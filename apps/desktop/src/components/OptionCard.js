import styles from "../styles/optionCard.module.css";
import background from "../assets/svg/background.svg";
import SearchBar from "./SearchBar.js";

const OptionCard = ({
	setShowOptions,
	fields,
	searchField,
	option,
	breadCrumbField,
	setBreadCrumbField,
}) => {
	console.log(breadCrumbField, "breadCrumbFieldoptioncard==============>", option);
	return (
		<div className={styles.optionView}>
			<div className={styles.branchCardView} style={{ backgroundImage: `url(${background})` }}>
				<div className={styles.titleAndSearchView}>
					<div style={{ width: "20%" }}></div>
					<h2 className={styles.title}>Select Your {fields[breadCrumbField?.length]?.value}</h2>
					<div style={{ width: "20%" }}>
						{/* {option.length > 0 && */}
						<SearchBar searchFunc={searchField} />
						{/* } */}
					</div>
				</div>

				{/* Branch grid */}
				{option.length == 0 ? (
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							width: "100%",
							height: "70%",
							color: "#fff",
						}}
					>
						No results found
					</div>
				) : (
					<div className={styles.grid}>
						{option?.map((field, index) => (
							<button
								onClick={() => {
									setBreadCrumbField([...breadCrumbField, field]);
									localStorage.setItem("BreadCrumbs", JSON.stringify([...breadCrumbField, field]));
									localStorage.setItem("fields", JSON.stringify(fields));
									setShowOptions(false);
								}}
								key={index}
								className={styles.branchButton}
							>
								{field.value}
							</button>
						))}
					</div>
				)}

				{/* Close */}
				<div className={styles.closeWrapper}>
					<button className={styles.closeBtn} onClick={() => setShowOptions(false)}>
						Close
					</button>
				</div>
			</div>
		</div>
	);
};

export default OptionCard;
