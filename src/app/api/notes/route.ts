import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createNoteSchema, listNotesSchema } from '@/lib/schemas/note';
import { sanitizeNoteContentServer } from '@/lib/utils/sanitize-server';
import { requireUser } from '@/lib/api-auth';

export async function GET(request: NextRequest) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  try {
    const { searchParams } = new URL(request.url);
    const query = listNotesSchema.parse({
      type: searchParams.get('type') ?? undefined,
      completed: searchParams.get('completed') ?? undefined,
      take: searchParams.get('take') ?? undefined,
      cursor: searchParams.get('cursor') ?? undefined,
    });

    const where: Record<string, unknown> = {};
    if (query.type) where.type = query.type;
    if (query.completed !== undefined) where.completed = query.completed;

    const notes = await prisma.note.findMany({
      where,
      include: {
        author: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: query.take + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });

    const hasMore = notes.length > query.take;
    const page = hasMore ? notes.slice(0, query.take) : notes;
    const nextCursor = hasMore ? page[page.length - 1]?.id ?? null : null;

    return NextResponse.json({ notes: page, nextCursor });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Parametros invalidos' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  try {
    const body = await request.json();
    const data = createNoteSchema.parse(body);

    const sanitized = {
      ...data,
      content: sanitizeNoteContentServer(data.content),
    };

    const note = await prisma.note.create({
      data: {
        ...sanitized,
        authorId: auth.user.id,
      },
      include: {
        author: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(note, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json({ error: 'Datos invalidos' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error del servidor' }, { status: 500 });
  }
}
