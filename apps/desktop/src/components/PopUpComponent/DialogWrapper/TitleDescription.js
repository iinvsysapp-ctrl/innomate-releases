import styles from "../../../styles/GlobalCustomDialog.module.css";
import AlertImage from "../../../assets/svg/alertPopupSvg.svg";
const TitleDescription = ({ Title, Description, note, icon }) => {
	console.warn("icon in comp", icon);
	let iconImage;
	if (icon) {
		switch (icon) {
			case "ALERT":
				iconImage = AlertImage;
				break;
			default:
				iconImage = null;
				break;
		}
	}

	return (
		<div className={styles.groupStyle}>
			{iconImage && (
				<div className={styles.iconCont}>
					<img
						src={iconImage}
						alt={icon}
						style={{ width: "60px", height: "60px", marginBottom: "10px" }}
					/>
				</div>
			)}

			<h2 className={styles.titleStyle}>{Title}</h2>

			{Description && <p className={styles.descriptionStyle}>{Description}</p>}

			{note && (
				<p className={`${styles.descriptionStyle} ${styles.noteStyle}`}>
					<strong>NOTE: </strong>
					{note}
				</p>
			)}
		</div>
	);
};

export default TitleDescription;
