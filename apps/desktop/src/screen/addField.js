import React from "react";
import styles from "../styles/AddField.module.css";
import background from "../assets/svg/background.svg";
import addBackground from "../assets/svg/addBG.svg";
import { useNavigate } from "react-router-dom";
import AddIcon from "../assets/svg/add.svg";
const AddField = () => {
	const navigate = useNavigate();

	const onSubmit = () => {
		navigate("/addTitle");
	};
	return (
		<div className={styles.full} style={{ backgroundImage: `url(${background})` }}>
			<div className={styles.fieldOuterCotainer}>
				<div className={styles.header}>
					<p style={{ margin: "0px" }}>GROUP CREATION</p>
				</div>

				<div
					className={styles.fieldOuterCont}
					style={{ backgroundImage: `url(${addBackground})` }}
				>
					<div className={styles.contButton}>
						<div className={styles.buttonContainer}>
							<button
								type="submit"
								onClick={() => {
									onSubmit();
								}}
								className={styles.addFieldbut}
							>
								<p style={{ margin: "0px" }}>Add Group</p>
								<img src={AddIcon} />
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default AddField;
