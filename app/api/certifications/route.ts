import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Certification } from "@/models";
import { authorize } from "@/lib/auth";
import { CertificationSchema } from "@/schemas";
import { handleError, json } from "@/lib/http";
import * as S from "@/lib/serialize";

export async function GET(request: NextRequest) {
  const auth = await authorize(request, "projects:read");
  if (auth instanceof Response) return auth;
  try {
    await connectDB();
    // Newest certificate first; the ones without a date come last.
    const items = await Certification.find().sort({ issuedDate: -1, createdAt: -1 }).lean();
    return json({ certifications: items.map(S.certification) });
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorize(request, "projects:add");
  if (auth instanceof Response) return auth;
  try {
    const data = CertificationSchema.parse(await request.json());
    await connectDB();
    const created = await Certification.create(data);
    return json({ message: "Certification created", id: String(created._id) }, 201);
  } catch (e) {
    return handleError(e);
  }
}
