import { StepBack } from "lucide-react";
import React from "react";
import { elementProps } from "@packages/shared";

function HeaderComponent() {
	return (
		<div
          {...elementProps("HeaderComponent_Container")}>
			<StepBack size={20} />
			<h1>Header</h1>
		</div>
	);
}

export default HeaderComponent;
