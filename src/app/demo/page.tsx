import type { Metadata } from "next";
import { DemoClient } from "@/app/demo/demo-client";

export const metadata: Metadata = {
	title: "Demo · next-seed",
	description:
		"Demo of the fetch API service, TanStack Query hooks, and react-call Callables.",
};

const DemoPage = () => <DemoClient />;

export default DemoPage;
