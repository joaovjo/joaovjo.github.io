import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import "../styles.css";
import { App } from "./app.tsx";
import { readAppData } from "./data.ts";

const data = readAppData();

hydrateRoot(
	document.getElementById("app") as HTMLElement,
	<StrictMode>
		<App data={data} />
	</StrictMode>,
);
