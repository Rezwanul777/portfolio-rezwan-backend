import { prisma } from '../src/config/prisma';
import { env } from '../src/config/env';
import { hashPassword } from '../src/utils/password';

/**
 * Seeds the admin account and the portfolio content from Rezwanul Haque's CV.
 * Run with: npm run db:seed
 */
async function main(): Promise<void> {
  const passwordHash = await hashPassword(env.ADMIN_PASSWORD);

  await prisma.user.upsert({
    where: { email: env.ADMIN_EMAIL },
    create: { email: env.ADMIN_EMAIL, name: env.ADMIN_NAME, passwordHash },
    update: { name: env.ADMIN_NAME, passwordHash },
  });

  await prisma.profile.upsert({
    where: { id: 'singleton' },
    create: {
      id: 'singleton',
      name: 'Rezwanul Haque',
      title: 'Full-Stack Web Developer (MERN)',
      bio: 'Enthusiastic web developer with four years of self-learning in front-end and back-end development. Strong foundation in React, Redux, Next.js, Node.js, Express, MongoDB and TypeScript. Currently IT Officer at DAS Certification.',
      email: 'rezwanul.haquebd777@gmail.com',
      phone: '+8801890440626',
      location: 'Sultangonj Para, Bogura, Bangladesh',
      github: 'https://github.com/Rezwanul777',
      linkedin: 'https://linkedin.com/in/rezwanul-haque-b56234214',
      available: 'Immediately available for full-time or part-time roles',
    },
    update: {},
  });

  await prisma.skill.deleteMany();
  await prisma.skill.createMany({
    data: [
      { name: 'React', category: 'FRONTEND', level: 'ADVANCED', proficiency: 85, icon: 'FiCode', order: 1 },
      { name: 'Redux', category: 'FRONTEND', level: 'INTERMEDIATE', proficiency: 70, icon: 'FiLayers', order: 2 },
      { name: 'Next.js', category: 'FRONTEND', level: 'INTERMEDIATE', proficiency: 70, icon: 'FiGlobe', order: 3 },
      { name: 'Tailwind CSS', category: 'FRONTEND', level: 'ADVANCED', proficiency: 85, icon: 'FiWind', order: 4 },
      { name: 'Bootstrap', category: 'FRONTEND', level: 'INTERMEDIATE', proficiency: 75, icon: 'FiBox', order: 5 },
      { name: 'Node.js', category: 'BACKEND', level: 'INTERMEDIATE', proficiency: 70, icon: 'FiServer', order: 1 },
      { name: 'Express.js', category: 'BACKEND', level: 'INTERMEDIATE', proficiency: 70, icon: 'FiServer', order: 2 },
      { name: 'MongoDB', category: 'BACKEND', level: 'INTERMEDIATE', proficiency: 65, icon: 'FiDatabase', order: 3 },
      { name: 'TypeScript', category: 'BACKEND', level: 'INTERMEDIATE', proficiency: 70, icon: 'FiCode', order: 4 },
      { name: 'Git / GitHub', category: 'TOOLS', level: 'ADVANCED', proficiency: 85, icon: 'FiGithub', order: 1 },
      { name: 'Vercel / Netlify', category: 'TOOLS', level: 'INTERMEDIATE', proficiency: 75, icon: 'FiCloud', order: 2 },
    ],
  });

  await prisma.experience.deleteMany();
  await prisma.experience.create({
    data: {
      role: 'IT Officer',
      company: 'DAS Certification',
      startDate: '2022',
      endDate: 'Present',
      period: '2022 - Present',
      description: 'Managed and maintained the company IT infrastructure. Provided technical support to staff and clients, reducing downtime. Collaborated with team members to optimize internal processes through technology.',
      order: 1,
    },
  });

  await prisma.project.deleteMany();
  const projects = [
    {
      slug: 'furniture-landing-page',
      title: 'Furniture Landing Page',
      subtitle: 'Responsive landing page for a furniture brand',
      briefDescription: 'A clean, user-friendly landing page built with React, Tailwind CSS and deployed on Vercel.',
      technologies: ['React', 'Tailwind CSS', 'Vercel'],
      live: 'https://furniture-landing-page-eta.vercel.app',
      clientRepo: 'https://github.com/Rezwanul777/Furniture-landing-page',
      order: 1,
    },
    {
      slug: 'university-website',
      title: 'University Website',
      subtitle: 'Institutional website with responsive design',
      briefDescription: 'A university website built with Bootstrap to showcase institutional information across devices.',
      technologies: ['Bootstrap', 'HTML', 'CSS'],
      live: 'https://prince-london-university.netlify.app',
      clientRepo: 'https://github.com/Rezwanul777/University-Project-Bootsrtap',
      order: 2,
    },
    {
      slug: 'hotel-rooftop',
      title: 'Hotel Rooftop',
      subtitle: 'Full-stack hotel website with REST API',
      briefDescription: 'A responsive React frontend backed by a Node.js and Express REST API for data processing and secure interactions.',
      technologies: ['React.js', 'Node.js', 'Express.js', 'REST API'],
      live: 'https://hotel-rooftop-frontend-hv5e.vercel.app',
      clientRepo: 'https://github.com/Rezwanul777/hotel-rooftop-frontend',
      serverRepo: 'https://github.com/Rezwanul777/hotel-rooftop-backend',
      order: 3,
    },
  ];

  for (const p of projects) {
    await prisma.project.create({
      data: {
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        briefDescription: p.briefDescription,
        published: true,
        order: p.order,
        technologies: { create: p.technologies.map((name) => ({ name })) },
        links: { create: { live: p.live, clientRepo: p.clientRepo, serverRepo: p.serverRepo ?? '' } },
      },
    });
  }

  console.log('Seed complete: admin account, profile, skills, experience and projects.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
