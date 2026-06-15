import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const limit = Number(req.nextUrl.searchParams.get("limit") || "50")
  const analyses = await prisma.analysis.findMany({
    orderBy: { createdAt: "desc" },
    take: Math.min(limit, 100),
  })

  return NextResponse.json({
    analyses: analyses.map((a) => ({
      ...a,
      results: safeParseResults(a.results),
    })),
  })
}

function safeParseResults(raw: string) {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id")

  if (id) {
    await prisma.analysis.delete({ where: { id } })
    return NextResponse.json({ message: "Analysis deleted" })
  }

  await prisma.analysis.deleteMany()
  return NextResponse.json({ message: "All history cleared" })
}