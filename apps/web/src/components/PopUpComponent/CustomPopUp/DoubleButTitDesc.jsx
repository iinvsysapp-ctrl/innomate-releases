import TitleDescription from "../DialogWrapper/TitleDescription.jsx";
import SingleButton from "../DialogWrapper/Singlebutton.jsx";

const DoubleButTitleDesc = (props) => {
	return (
		<div className="w-full h-full">
			<TitleDescription
				Title={props.title}
				Description={props.desc}
				note={props?.note}
				icon={props?.icon}
			/>

			<div className="flex w-full flex-row justify-end gap-3 h-[6vh]">
				{props.but1Text && (
					<SingleButton
						text={props.but1Text}
						onClick={props.cancel_dismissModal}
						variant="outline"
					/>
				)}

				<SingleButton
					text={props.but2Text}
					onClick={props.submit_dismissModal}
					variant={props.but2Variant || "primary"}
				/>
			</div>
		</div>
	);
};

export default DoubleButTitleDesc;
