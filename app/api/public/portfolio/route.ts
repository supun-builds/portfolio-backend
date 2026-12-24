import { connectDB } from "@/lib/db";
import { Certification, Profile, Project, Research, Technology } from "@/models";
import { json } from "@/lib/http";
import * as S from "@/lib/serialize";

// Everything the public portfolio needs, in one request. No auth, read-only.
export async function GET() {
  await connectDB();
  const [profile, projects, technologies, researchList, certifications] = await Promise.all([
    Profile.findOne({ key: "main" }).lean(),
    Project.find({ status: "PUBLISHED" }).sort({ order: 1, createdAt: -1 }).populate("technologies").lean(),
    Technology.find().sort({ order: 1, createdAt: 1 }).lean(),
    Research.find({ status: "PUBLISHED" }).sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
    // Newest first; the ones without a date come last, as in the admin.
    Certification.find().select("name description issuedDate image").sort({ issuedDate: -1, createdAt: -1 }).lean(),
  ]);
  return json(
    {
      profile: S.profile(profile),
      projects: projects.map(S.project),
      technologies: technologies.map(S.tech),
      research: researchList.map(S.research),
      certifications: certifications.map(S.publicCertification),
    },
    200,
    { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
  );
}
