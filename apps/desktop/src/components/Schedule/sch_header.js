import styles from "../../styles/AddEditSchedule.module.css";
import DeleteIcon from "../../assets/svg/delete.svg";

const Sch_Header = ({ onDelete, isEdit }) => {
	return (
		<div className={styles.header_outer}>
			<h1 className={styles.header_text}>{isEdit ? "Edit Schedule" : "Add Schedule"}</h1>
			{isEdit ? (
				<div className={styles.delete_cont} onClick={() => onDelete()}>
					<img src={DeleteIcon} style={{ width: "0.9vw" }} />
					<p className={styles.delete_text}>Delete</p>
				</div>
			) : (
				<></>
			)}
		</div>
	);
};

export default Sch_Header;
