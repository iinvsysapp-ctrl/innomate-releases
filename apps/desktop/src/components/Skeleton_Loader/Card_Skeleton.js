import styles from "../../styles/Skeleton.module.css";

const Card_Skeleton = ({ width, height, borderRadius }) => {
	return <div className={styles.Skeleton} style={{ width, height, borderRadius }}></div>;
};

export default Card_Skeleton;
