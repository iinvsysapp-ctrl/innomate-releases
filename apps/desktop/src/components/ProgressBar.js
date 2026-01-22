import styles from "../styles/AddFieldData.module.css";

const ProgressBar = ({ steps, currentStep }) => {
	console.log("stepssssssss", steps);
	return (
		<div className={styles.progressWrapper}>
			{steps?.map((step, index) => (
				<div key={index} className={styles.stepItem}>
					<div className={styles.stepWrapper}>
						<div className={`${styles.circle} `}>
							<div
								className={`${styles.innercircle} ${
									index <= currentStep ? styles.active_progress : ""
								}`}
							></div>
						</div>
						{index < steps.length - 1 && (
							<div className={`${styles.line} ${index < currentStep ? styles.activeLine : ""}`} />
						)}
					</div>
					<div className={styles.label}>{step?.value}</div>
				</div>
			))}
		</div>
	);
};
export default ProgressBar;
