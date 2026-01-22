import SingleButton from "../DialogWrapper/Singlebutton.js";
import TitleDescription from "../DialogWrapper/TitleDescription.js";
import styles from "../../../styles/GlobalCustomDialog.module.css";

const DoubleButTitleDesc = (props) => {
	console.error("propssss", props);
	return (
		<div className={styles.outercont}>
			<TitleDescription
				Title={props.title}
				Description={props.desc}
				note={props?.note}
				icon={props?.icon}
			/>

			<div className={styles.buttonGroup}>
				{props.but1Text && (
					<SingleButton
						text={props.but1Text}
						onClick={props.cancel_dismissModal}
						backgroundcolor={"#c4c4c492"}
						color={"black"}
					/>
				)}
				<SingleButton text={props.but2Text} onClick={props.submit_dismissModal} />
			</div>
		</div>
	);
};

export default DoubleButTitleDesc;
