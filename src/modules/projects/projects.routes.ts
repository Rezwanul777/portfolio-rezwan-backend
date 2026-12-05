import { Router } from 'express';
import { z } from 'zod';

import { prisma } from '../../config/prisma';
import { HttpStatus } from '../../constants';
import { authenticate } from '../../middlewares/authenticate';
import { handleMulterUpload, uploadImage } from '../../middlewares/upload';
import { validate } from '../../middlewares/validate';
import { AppError } from '../../types';
import { sendSuccess } from '../../utils/api-response';
import { asyncHandler } from '../../utils/async-handler';
import { slugify } from '../../utils/slug';
import { uploadImageBuffer } from '../../uploads/upload.service';

/**
 * | Method | Endpoint                | Auth   |
 * |--------|-------------------------|--------|
 * | GET    | /api/projects           | Public (published only) |
 * | GET    | /api/projects/all       | Admin (includes drafts) |
 * | GET    | /api/projects/:slug     | Public (published only) |
 * | POST   | /api/projects           | Admin  |
 * | PUT    | /api/projects/:id       | Admin  |
 * | DELETE | /api/projects/:id       | Admin  |
 * | POST   | /api/projects/:id/image | Admin  |
 */
const linksSchema = z.object({
  live: z.string().trim().default(''),
  clientRepo: z.string().trim().default(''),
  serverRepo: z.string().trim().default(''),
});

const projectSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z.string().trim().min(1).max(160).optional(),
  subtitle: z.string().trim().max(200).default(''),
  briefDescription: z.string().trim().max(500).default(''),
  content: z.string().max(20000).default(''),
  published: z.boolean().default(false),
  order: z.number().int().default(0),
  technologies: z.array(z.object({ name: z.string().trim().min(1), fullWidth: z.boolean().default(false) })).default([]),
  links: linksSchema.optional(),
  challenges: z.array(z.string().trim().min(1)).default([]),
  futurePlans: z.array(z.string().trim().min(1)).default([]),
});

const projectUpdateSchema = projectSchema.partial();

type ProjectInput = z.infer<typeof projectSchema>;

const INCLUDE = {
  technologies: true,
  links: true,
  challenges: { orderBy: { order: 'asc' as const } },
  futurePlans: { orderBy: { order: 'asc' as const } },
} as const;

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = slugify(base) || 'project';
  let suffix = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const found = await prisma.project.findUnique({ where: { slug }, select: { id: true } });
    if (!found || found.id === excludeId) return slug;
    suffix += 1;
    slug = `${slugify(base) || 'project'}-${suffix}`;
  }
}

function nestedFrom(input: ProjectInput) {
  return {
    technologies: { create: input.technologies },
    links: input.links ? { create: input.links } : undefined,
    challenges: { create: input.challenges.map((text, order) => ({ text, order })) },
    futurePlans: { create: input.futurePlans.map((text, order) => ({ text, order })) },
  };
}

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const projects = await prisma.project.findMany({
      where: { published: true },
      orderBy: { order: 'asc' },
      include: INCLUDE,
    });
    sendSuccess(res, projects);
  }),
);

router.get(
  '/all',
  authenticate,
  asyncHandler(async (_req, res) => {
    const projects = await prisma.project.findMany({ orderBy: { order: 'asc' }, include: INCLUDE });
    sendSuccess(res, projects);
  }),
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const project = await prisma.project.findUnique({ where: { slug: req.params.slug }, include: INCLUDE });
    if (!project || !project.published) throw new AppError('Project not found', HttpStatus.NOT_FOUND);
    sendSuccess(res, project);
  }),
);

router.post(
  '/',
  authenticate,
  validate(projectSchema),
  asyncHandler(async (req, res) => {
    const input = req.body as ProjectInput;
    const slug = await uniqueSlug(input.slug ?? input.title);
    const project = await prisma.project.create({
      data: {
        slug,
        title: input.title,
        subtitle: input.subtitle,
        briefDescription: input.briefDescription,
        content: input.content,
        published: input.published,
        order: input.order,
        ...nestedFrom(input),
      },
      include: INCLUDE,
    });
    sendSuccess(res, project, 'Project created', HttpStatus.CREATED);
  }),
);

router.put(
  '/:id',
  authenticate,
  validate(projectUpdateSchema),
  asyncHandler(async (req, res) => {
    const id = req.params.id;
    const input = req.body as Partial<ProjectInput>;
    const existing = await prisma.project.findUnique({ where: { id }, select: { id: true, title: true } });
    if (!existing) throw new AppError('Project not found', HttpStatus.NOT_FOUND);

    const slug = input.slug !== undefined || input.title !== undefined
      ? await uniqueSlug(input.slug ?? input.title ?? existing.title, id)
      : undefined;

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...(slug !== undefined && { slug }),
        ...(input.title !== undefined && { title: input.title }),
        ...(input.subtitle !== undefined && { subtitle: input.subtitle }),
        ...(input.briefDescription !== undefined && { briefDescription: input.briefDescription }),
        ...(input.content !== undefined && { content: input.content }),
        ...(input.published !== undefined && { published: input.published }),
        ...(input.order !== undefined && { order: input.order }),
        ...(input.technologies !== undefined && {
          technologies: { deleteMany: {}, create: input.technologies },
        }),
        ...(input.links !== undefined && {
          links: { upsert: { create: input.links, update: input.links } },
        }),
        ...(input.challenges !== undefined && {
          challenges: { deleteMany: {}, create: input.challenges.map((text, order) => ({ text, order })) },
        }),
        ...(input.futurePlans !== undefined && {
          futurePlans: { deleteMany: {}, create: input.futurePlans.map((text, order) => ({ text, order })) },
        }),
      },
      include: INCLUDE,
    });
    sendSuccess(res, project, 'Project updated');
  }),
);

router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.project.delete({ where: { id: req.params.id } });
    sendSuccess(res, null, 'Project deleted');
  }),
);

router.post(
  '/:id/image',
  authenticate,
  handleMulterUpload(uploadImage.single('image')),
  asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError('No image file provided', HttpStatus.BAD_REQUEST);
    const url = await uploadImageBuffer(req.file.buffer, 'projects');
    const project = await prisma.project.update({ where: { id: req.params.id }, data: { image: url } });
    sendSuccess(res, project, 'Image uploaded');
  }),
);

export const projectsRouter = router;
