import { NextRequest, NextResponse } from "next/server";
import { uploadFile, uploadJson } from "@/lib/pinata";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const cover = form.get("cover") as File;
  const book = form.get("book") as File;
  const title = form.get("title") as string;
  const price = form.get("price") as string;

  if (!cover || !book) {
    return NextResponse.json({ error: "Missing files" }, { status: 400 });
  }

  const [coverCid, contentCid] = await Promise.all([
    uploadFile(cover),
    uploadFile(book),
  ]);

  const metadataUri = await uploadJson({ title, price, coverCid, contentCid });

  return NextResponse.json({ coverCid, contentCid, metadataUri });
}
