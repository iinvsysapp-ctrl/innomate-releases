import styles from "../styles/AddFieldData.module.css";
import edit from "../assets/svg/editIcon.svg";
import { useNavigate } from "react-router-dom";

const AddFieldHeirarchy = ({ title, activeTitle, route }) => {
	console.error("title/......", activeTitle, title);
	const navigate = useNavigate();
	return (
		<div className={styles.tabOuter}>
			<div className={styles.editOuterCont}>
				{route === "settings" && (
					<div
						className={styles.editFieldsTitle}
						style={{ cursor: "pointer" }}
						onClick={() => navigate("/addTitle", { state: { screen: "addTitle" } })}
					>
						<p style={{ textDecoration: "underline", margin: "0px", fontSize: "12px" }}>
							Edit Groups
						</p>
						<img src={edit} style={{ color: "white" }} height={15} />
					</div>
				)}
			</div>
			<div className={styles.tabGroup}>
				{title?.map((field, index) => (
					<div
						key={field.value}
						style={{ marginRight: index !== title.length - 1 ? "20px" : "0px" }}
						className={styles.tab}
					>
						<span className={activeTitle[title[index].value] ? styles.active : styles.inactive}>
							{field.value}
						</span>
					</div>
				))}
			</div>
		</div>
	);
};

export default AddFieldHeirarchy;
