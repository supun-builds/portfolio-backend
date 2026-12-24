import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { Project } from "@/models";
import { authorize } from "@/lib/auth";
import { ProjectOrderSchema } from "@/schemas";
import { handleError, json } from "@/lib/http";

// Saves the display order: the first id is shown first. Expects every project, so no two can share a place.
export async function PUT(request: NextRequest) {
  const auth = await authorize(request, "projects:edit");
  if (auth instanceof Response) return auth;
  try {
    const { ids } = ProjectOrderSchema.parse(await request.json());
    await connectDB();
    const existing = new Set((await Project.find().select("_id").lean()).map((p) => String(p._id)));
    if (existing.size !== ids.length || !ids.every((id) => existing.has(id))) {
      return json({ message: "The project list has changed. Reload the page and try again." }, 409);
    }
    await Project.bulkWrite(
      ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: i + 1 } }, timestamps: false } }))
    );
    return json({ message: "Order saved" });
  } catch (e) {
    return handleError(e);
  }
}
