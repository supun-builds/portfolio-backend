import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Certification } from "@/models";
import { authorize } from "@/lib/auth";
import { CertificationSchema } from "@/schemas";
import { handleError, isObjectId, json } from "@/lib/http";
import { deleteFiles } from "@/lib/files";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(request: NextRequest, { params }: Ctx) {
  const auth = await authorize(request, "projects:edit");
  if (auth instanceof Response) return auth;
  try {
    const { id } = await params;
    if (!isObjectId(id)) return json({ message: "Certification not found" }, 404);
    const data = CertificationSchema.parse(await request.json());
    await connectDB();
    const before = await Certification.findByIdAndUpdate(id, { $set: data }).lean();
    if (!before) return json({ message: "Certification not found" }, 404);
    if (before.image !== data.image) await deleteFiles([before.image]);
    return json({ message: "Certification updated" });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const auth = await authorize(request, "projects:delete");
  if (auth instanceof Response) return auth;
  try {
    const { id } = await params;
    if (!isObjectId(id)) return json({ message: "Certification not found" }, 404);
    await connectDB();
    const doc = await Certification.findByIdAndDelete(id).lean();
    if (!doc) return json({ message: "Certification not found" }, 404);
    await deleteFiles([doc.image]);
    return json({ message: "Certification deleted" });
  } catch (e) {
    return handleError(e);
  }
}
