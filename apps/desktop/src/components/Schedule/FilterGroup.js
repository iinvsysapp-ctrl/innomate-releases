import styles from "../../styles/SchedulerComponent.module.css";
const FilterGroup = ({ name, isSelected, index, setSelected }) => {
	return (
		<div
			className={styles.filter_outer}
			style={{
				border: isSelected ? "1px solid rgba(217, 217, 217, 0.9)" : "none",
			}}
			onClick={() => {
				setSelected((prev) =>
					prev.map((item, i) => ({
						...item,
						isSelected: i === index,
					}))
				);
			}}
		>
			{name}
		</div>
	);
};

export default FilterGroup;
