import React from "react";
import styles from "../styles/BreadCrumbs.module.css";
import arrow from "../assets/svg/breadcrumbarrow.svg";

const BreadCrumbs = ({ title, option, setBreadCrumbField }) => {
  console.log("option.......", option, title);

  return (
    <div className={styles.wrapper}>
      <div className={styles.breadcrumb}>
        {option?.map((field, index) => (
          <React.Fragment key={field._id + index}>
            <span
              className={index === option.length - 1 ? styles.active : ""}
              onClick={() => {
                console.error("feild value", field, option, title);
                let updatedBreadcrumbs = option.slice(0, index);
                if (index === 0) {
                  updatedBreadcrumbs = title[0] ? [title[0]] : [];
                } else {
                  updatedBreadcrumbs = option.slice(0, index);
                }

                console.log("updatedBreadcrumbs", updatedBreadcrumbs, option);
                setBreadCrumbField(updatedBreadcrumbs);
                localStorage.setItem("BreadCrumbs", JSON.stringify(updatedBreadcrumbs));
              }}
            >
              {field.value}
            </span>

            {index !== option.length - 1 && (
              <div
                className={styles.breadcrumbArrow}
                style={{ backgroundImage: `url(${arrow})` }}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default BreadCrumbs;
