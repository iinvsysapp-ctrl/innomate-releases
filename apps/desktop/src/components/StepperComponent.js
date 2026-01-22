import styles from "../styles/Stepper.module.css";

const Stepper = ({ parent, child }) => {
	return (
		<div className={styles.stepper}>
			{parent.map((label, index) => (
				<div key={index} className={styles.stepperItem}>
					<div className={styles.stepperLabel}>{label.value}</div>
					<div className={styles.dotWithLine}></div>
					{index < parent.length - 1 && <div className={styles.line}></div>}
					{index < child.length && (
						<>
							<div className={styles.line1}></div>

							<div className={styles.dotWithLine1}></div>
						</>
					)}
					<div className={styles.stepperLabel1}>{child[index]}</div>
				</div>
			))}
		</div>
	);
};

export default Stepper;
