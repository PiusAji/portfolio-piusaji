import sharp from "sharp";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { mongooseAdapter } from "@payloadcms/db-mongodb";
import { buildConfig } from "payload";
import path from "path";
import { fileURLToPath } from "url";
import { cloudStoragePlugin } from "@payloadcms/plugin-cloud-storage";
import type {
  Adapter,
  GeneratedAdapter,
} from "@payloadcms/plugin-cloud-storage/types";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// ✅ CONFIGURE CLOUDINARY IMMEDIATELY
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

console.log("Cloudinary config:", {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  configured: !!cloudinary.config().cloud_name,
});

// Cloudinary adapter
const cloudinaryAdapter =
  ({ folder = "Portfolio" }: { folder?: string }): Adapter =>
  ({ collection, prefix }): GeneratedAdapter => {
    let storageClient: typeof cloudinary | null = null;
    const folderSrc = folder ? folder.replace(/^\/|\/$/g, "") + "/" : "";

    const getStorageClient = () => {
      if (storageClient) return storageClient;
      storageClient = cloudinary;
      return storageClient;
    };

    return {
      name: "cloudinary",

      handleUpload: async ({ data, file }) => {
        const fileKey = path.posix.join(
          data.prefix || prefix || "",
          file.filename
        );

        console.log("Uploading - fileKey:", fileKey, "folder:", folderSrc);

        const result = await new Promise<any>((resolve, reject) => {
          const uploadStream = getStorageClient().uploader.upload_stream(
            {
              resource_type: "auto",
              public_id: fileKey,
              folder: folderSrc.replace(/\/$/, ""),
            },
            (error, result) => {
              if (error) return reject(error);
              if (!result) return reject(new Error("Upload failed"));
              console.log("Upload result:", result);
              resolve(result);
            }
          );

          if (file.tempFilePath) {
            const stream = fs.createReadStream(file.tempFilePath);
            stream.pipe(uploadStream);
          } else if (file.buffer) {
            uploadStream.end(file.buffer);
          } else {
            reject(new Error("No file data available"));
          }
        });

        // Store the actual Cloudinary data
        data.cloudinaryUrl = result.secure_url;
        data.cloudinaryPublicId = result.public_id;
        data.cloudinaryResourceType = result.resource_type;
        console.log("Stored cloudinary data:", {
          url: data.cloudinaryUrl,
          publicId: data.cloudinaryPublicId,
          resourceType: data.cloudinaryResourceType,
        });

        return data;
      },

      handleDelete: async ({ doc }) => {
        const publicId = (doc as any).cloudinaryPublicId;
        const resourceType = (doc as any).cloudinaryResourceType || "image";

        console.log("Deleting from Cloudinary:", { publicId, resourceType });

        if (!publicId) {
          console.error("No cloudinaryPublicId found in document");
          return;
        }
      },

      staticHandler: (req, { params }) => {
        return new Response("Not Found", { status: 404 });
      },
    };
  };

export default buildConfig({
  admin: {
    user: "users",
  },

  editor: lexicalEditor(),

  collections: [
    {
      slug: "users",
      auth: true,
      fields: [
        {
          name: "name",
          type: "text",
        },
      ],
    },
    {
      slug: "media",
      upload: {
        adminThumbnail: ({ doc }: { doc: Record<string, any> }): string => {
          if (doc.cloudinaryUrl) {
            console.log("Using cloudinaryUrl:", doc.cloudinaryUrl);
            return doc.cloudinaryUrl;
          }

          const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
          if (doc.cloudinaryPublicId && cloudName) {
            const url = `https://res.cloudinary.com/${cloudName}/image/upload/${doc.cloudinaryPublicId}`;
            console.log("Constructed URL from publicId:", url);
            return url;
          }

          const url =
            doc.url ||
            `https://res.cloudinary.com/${cloudName}/image/upload/Portfolio/${doc.filename}`;
          console.log("Fallback URL:", url);
          return url;
        },
      },
      // ✅ ADD THIS - Critical for populating media in relationships
      defaultPopulate: {
        cloudinaryUrl: true,
        cloudinaryPublicId: true,
        filename: true,
        alt: true,
        url: true,
      },
      fields: [
        {
          name: "alt",
          type: "text",
        },
        {
          name: "cloudinaryUrl",
          type: "text",
          admin: { hidden: true },
        },
        {
          name: "cloudinaryPublicId",
          type: "text",
          admin: { hidden: true },
        },
        {
          name: "cloudinaryResourceType",
          type: "text",
          admin: { hidden: true },
        },
      ],
    },
    {
      slug: "scenes",
      admin: {
        useAsTitle: "heading",
        defaultColumns: ["heading", "sceneType", "updatedAt"],
      },
      access: {
        read: () => true,
      },
      fields: [
        {
          name: "heading",
          type: "text",
          required: true,
          label: "Scene Heading",
        },
        {
          name: "subheading",
          type: "text",
          required: false,
          label: "Scene Subheading",
        },
        {
          name: "sceneType",
          type: "select",
          required: true,
          options: [
            { label: "Blackhole", value: "blackhole" },
            { label: "Journey to Mars", value: "mars" },
            { label: "Mars Surface", value: "mars-surface" },
            { label: "Earth Orbit", value: "earth-orbit" },
            { label: "Inside the Warship", value: "warship" },
          ],
          label: "Scene Type",
        },
        {
          name: "description",
          type: "richText",
          required: false,
          label: "Scene Description",
          editor: lexicalEditor({
            features: ({ defaultFeatures }) => [...defaultFeatures],
          }),
        },
        // ✅ UPDATED: Renamed from "image" to "imageFirst" for compare component
        {
          name: "imageFirst",
          type: "upload",
          relationTo: "media",
          required: false,
          label: "First Image (Before)",
          admin: {
            description: "Used as the 'before' image in compare slider",
          },
        },
        // ✅ NEW: Added second image for compare component
        {
          name: "imageSecond",
          type: "upload",
          relationTo: "media",
          required: false,
          label: "Second Image (After)",
          admin: {
            description: "Used as the 'after' image in compare slider",
          },
        },
        {
          name: "flipSentences",
          type: "array",
          required: false,
          minRows: 2,
          maxRows: 10,
          label: "Flip Sentences",
          admin: {
            condition: (data) => data.sceneType === "mars-surface",
            description: "Sentences that will animate/flip during scroll",
          },
          fields: [
            {
              name: "text",
              type: "text",
              required: true,
              label: "Sentence",
            },
            {
              name: "order",
              type: "number",
              required: true,
              label: "Order",
              defaultValue: 0,
            },
          ],
        },
        {
          name: "scrollTriggerInterval",
          type: "number",
          required: false,
          label: "Scroll Trigger Interval (optional)",
          admin: {
            condition: (data) => data.sceneType === "mars-surface",
            description: "Scroll amount before flipping to next sentence",
          },
          defaultValue: 100,
        },
        {
          name: "techStackItems",
          type: "relationship",
          relationTo: "tech-stack",
          hasMany: true,
          required: false,
          label: "Tech Stack Items",
          admin: {
            condition: (data) => data.sceneType === "mars",
            description: "Select technologies to display in this scene",
          },
        },
        {
          name: "projects",
          type: "relationship",
          relationTo: "projects",
          hasMany: true,
          required: false,
          label: "Featured Projects",
          admin: {
            condition: (data) => data.sceneType === "earth-orbit",
            description: "Projects to display in this scene",
          },
        },
      ],
    },
    {
      slug: "tech-stack",
      admin: {
        useAsTitle: "name",
        defaultColumns: ["name", "category"],
      },
      access: {
        read: () => true,
      },
      fields: [
        {
          name: "name",
          type: "text",
          required: true,
          label: "Technology Name",
        },
        {
          name: "icon",
          type: "upload",
          relationTo: "media",
          required: true,
          label: "Technology Icon/Logo",
        },
        {
          name: "category",
          type: "select",
          required: true,
          options: [
            { label: "Frontend Framework", value: "frontend-framework" },
            { label: "Styling", value: "styling" },
            { label: "Animation", value: "animation" },
            { label: "3D/Graphics", value: "3d-graphics" },
            { label: "Backend/Database", value: "backend-database" },
            { label: "CMS/Tools", value: "cms-tools" },
            { label: "Deployment", value: "deployment" },
            { label: "Payment/E-commerce", value: "payment-ecommerce" },
          ],
          label: "Category",
        },
        {
          name: "description",
          type: "textarea",
          required: false,
          label: "Brief Description (optional)",
        },
        {
          name: "yearsOfExperience",
          type: "number",
          required: false,
          label: "Years of Experience (optional)",
        },
        {
          name: "order",
          type: "number",
          required: false,
          label: "Display Order",
          admin: {
            description: "Lower numbers appear first",
          },
        },
      ],
    },
    {
      slug: "projects",
      admin: {
        useAsTitle: "title",
        defaultColumns: ["title", "year", "featured", "order"],
      },
      access: {
        read: () => true,
      },
      fields: [
        {
          name: "title",
          type: "text",
          required: true,
          label: "Project Title",
        },
        {
          name: "slug",
          type: "text",
          required: true,
          unique: true,
          label: "URL Slug",
          admin: {
            description: "Auto-generated from title, used in URL",
          },
          hooks: {
            beforeValidate: [
              ({ value, data }) => {
                if (!value && data?.title) {
                  return data.title
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, "");
                }
                return value;
              },
            ],
          },
        },
        {
          name: "description",
          type: "richText",
          required: true,
          label: "Project Description",
          editor: lexicalEditor({
            features: ({ defaultFeatures }) => [...defaultFeatures],
          }),
        },
        {
          name: "year",
          type: "number",
          required: true,
          label: "Year Completed",
          admin: {
            description: "e.g., 2024",
          },
        },
        {
          name: "mainImage",
          type: "upload",
          relationTo: "media",
          required: true,
          label: "Main Project Image",
        },
        {
          name: "thumbnailImage",
          type: "upload",
          relationTo: "media",
          required: false,
          label: "Thumbnail (optional)",
          admin: {
            description:
              "Used for card displays. Falls back to mainImage if not set.",
          },
        },
        {
          name: "gallery",
          type: "array",
          required: false,
          label: "Project Gallery",
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              required: true,
            },
            {
              name: "caption",
              type: "text",
              required: false,
            },
          ],
        },
        {
          name: "liveUrl",
          type: "text",
          required: false,
          label: "Live Project URL",
          admin: {
            placeholder: "https://example.com",
          },
        },
        {
          name: "githubUrl",
          type: "text",
          required: false,
          label: "GitHub Repository URL",
          admin: {
            placeholder: "https://github.com/username/repo",
          },
        },
        {
          name: "techStack",
          type: "relationship",
          relationTo: "tech-stack",
          hasMany: true,
          required: true,
          label: "Technologies Used",
        },
        {
          name: "role",
          type: "text",
          required: true,
          label: "Your Role",
          admin: {
            placeholder: "e.g., Full Stack Developer, Designer",
          },
        },
        {
          name: "client",
          type: "text",
          required: false,
          label: "Client/Company (optional)",
        },
        {
          name: "duration",
          type: "text",
          required: false,
          label: "Project Duration (optional)",
          admin: {
            placeholder: "e.g., 2 months, 6 weeks",
          },
        },
        {
          name: "featured",
          type: "checkbox",
          required: false,
          defaultValue: false,
          label: "Featured Project",
          admin: {
            description: "Display this project in the 3D scene",
          },
        },
        {
          name: "order",
          type: "number",
          required: false,
          label: "Display Order",
          admin: {
            description: "Lower numbers appear first",
          },
          defaultValue: 0,
        },
      ],
    },
  ],

  secret: process.env.PAYLOAD_SECRET || "",

  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },

  db: mongooseAdapter({
    url: process.env.DATABASE_URI || "",
  }),

  plugins: [
    cloudStoragePlugin({
      collections: {
        media: {
          adapter: cloudinaryAdapter({ folder: "Portfolio" }),
          disableLocalStorage: true,
          disablePayloadAccessControl: true,
          // ✅ CRITICAL FIX: Generate URLs properly without SDK dependency
          generateFileURL: ({ filename, prefix }) => {
            const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
            if (!cloudName) {
              console.error("❌ CLOUDINARY_CLOUD_NAME is not set!");
              return "";
            }

            // Construct the public_id path
            const publicId = prefix
              ? `Portfolio/${prefix}/${filename}`
              : `Portfolio/${filename}`;

            // Generate the URL directly (no SDK dependency)
            const url = `https://res.cloudinary.com/${cloudName}/image/upload/${publicId}`;

            console.log("✅ Generated URL:", url);
            return url;
          },
        },
      },
    }),
  ],

  sharp,
});