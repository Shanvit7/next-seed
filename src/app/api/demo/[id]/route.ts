import { NextResponse } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { parseName } from "@/lib/parse-name";

type RouteContext = { params: Promise<{ id: string }> };

export const GET = async (_req: Request, { params }: RouteContext) => {
	const { id } = await params;
	const item = demoStore.get(id);
	if (!item) {
		return NextResponse.json({ message: "Not found" }, { status: 404 });
	}
	return NextResponse.json(item);
};

export const PATCH = async (req: Request, { params }: RouteContext) => {
	const { id } = await params;
	const name = parseName(await req.json().catch(() => null));
	if (!name) {
		return NextResponse.json({ message: "name is required" }, { status: 400 });
	}
	const item = demoStore.rename(id, name);
	if (!item) {
		return NextResponse.json({ message: "Not found" }, { status: 404 });
	}
	return NextResponse.json(item);
};

export const DELETE = async (_req: Request, { params }: RouteContext) => {
	const { id } = await params;
	if (!demoStore.remove(id)) {
		return NextResponse.json({ message: "Not found" }, { status: 404 });
	}
	return new NextResponse(null, { status: 204 });
};
