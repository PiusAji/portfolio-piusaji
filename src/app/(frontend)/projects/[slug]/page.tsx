import { getPayload } from "payload";
import config from "@payload-config";
import { notFound } from "next/navigation";
import ProjectDetailClient from "./ProjectDetailClient";

// Helper to extract text from Lexical
const extractTextFromLexical = (lexicalData: any): string => {
  if (!lexicalData || !lexicalData.root) return "";

  const extractText = (node: any): string => {
    if (!node) return "";
    if (node.type === "text") {
      return node.text || "";
    }
    if (node.children && Array.isArray(node.children)) {
      return node.children.map(extractText).join(" ");
    }
    return "";
  };

  return extractText(lexicalData.root);
};

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const payload = await getPayload({ config });

  // Fetch the specific project by slug with full depth
  const result = await payload.find({
    collection: "projects",
    where: {
      slug: {
        equals: slug,
      },
    },
    depth: 3,
    limit: 1,
  });

  const project = result.docs[0];

  if (!project) {
    notFound();
  }

  // Process the project data to ensure proper structure
  const processedProject = {
    id: project.id,
    title: project.title,
    slug: project.slug,
    year: project.year,
    role: project.role,
    client: project.client,
    duration: project.duration,
    liveUrl: project.liveUrl,
    githubUrl: project.githubUrl,
    description:
      typeof project.description === "string"
        ? project.description
        : extractTextFromLexical(project.description),
    mainImage: {
      url:
        (project.mainImage as any)?.url ||
        (project.mainImage as any)?.cloudinaryUrl ||
        "",
      cloudinaryUrl: (project.mainImage as any)?.cloudinaryUrl || "",
      alt: (project.mainImage as any)?.alt || project.title,
    },
    gallery:
      project.gallery?.map((item: any) => ({
        image: {
          url: item.image?.url || item.image?.cloudinaryUrl || "",
          cloudinaryUrl: item.image?.cloudinaryUrl || "",
        },
        caption: item.caption || "",
      })) || [],
    techStack: Array.isArray(project.techStack)
      ? project.techStack.map((tech: any) => ({
          name: tech.name || "",
          icon: {
            url: tech.icon?.url || tech.icon?.cloudinaryUrl || "",
            cloudinaryUrl: tech.icon?.cloudinaryUrl || "",
          },
        }))
      : [],
  };

  return <ProjectDetailClient project={processedProject} />;
}

// Generate static params for all projects (optional but recommended for performance)
export async function generateStaticParams() {
  const payload = await getPayload({ config });

  const projects = await payload.find({
    collection: "projects",
    limit: 100,
  });

  return projects.docs.map((project) => ({
    slug: project.slug,
  }));
}

// Optional: Generate metadata for SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const payload = await getPayload({ config });

  const result = await payload.find({
    collection: "projects",
    where: {
      slug: {
        equals: slug,
      },
    },
    depth: 1,
    limit: 1,
  });

  const project = result.docs[0];

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: `${project.title} | Projects`,
    description:
      typeof project.description === "string"
        ? project.description
        : extractTextFromLexical(project.description),
  };
}
