import styles from "../../../styles/GlobalCustomDialog.module.css";

const SingleButton = ({ text, onClick, backgroundcolor, color }) => {
	return (
		<div className={styles.singleButtonContainer}>
			<button
				className={styles.singleButton}
				onClick={onClick}
				style={{ backgroundColor: backgroundcolor, color: color }}
			>
				{text}
			</button>
		</div>
	);
};

export default SingleButton;
