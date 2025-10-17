import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { z } from "zod";

const CreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  price: z.number().int().nonnegative(),
  isDonation: z.boolean().optional().default(false),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR"]).optional(),
  category: z.enum(["CLOTHING", "ACCESSORIES", "ELECTRONICS", "FURNITURE", "HOME", "LUGGAGE", "OTHER"]).optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  images: z.array(z.string().url()).optional().default([]),
});

export async function GET() {
  const listings = await prisma.listing.findMany({
    where: { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    include: { images: true, seller: { select: { id: true, name: true } } },
    take: 50,
  });
  return NextResponse.json({ listings });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { images, ...data } = parsed.data;
  const created = await prisma.listing.create({
    data: {
      ...data,
      sellerId: user.id,
      images: { create: images.map((url, i) => ({ url, position: i })) },
    },
  });
  return NextResponse.json({ listing: created }, { status: 201 });
}
