import { NextResponse } from "next/server";
import { demoStore } from "@/lib/demo-store";
import { parseName } from "@/lib/parse-name";

export const GET = async (req: Request) => {
	const search = new URL(req.url).searchParams.get("q")?.toLowerCase().trim();
	const items = search
		? demoStore
				.list()
				.filter((item) => item.name.toLowerCase().includes(search))
		: demoStore.list();
	return NextResponse.json(items);
};

export const POST = async (req: Request) => {
	const name = parseName(await req.json().catch(() => null));
	if (!name) {
		return NextResponse.json({ message: "name is required" }, { status: 400 });
	}
	return NextResponse.json(demoStore.create(name), { status: 201 });
};
