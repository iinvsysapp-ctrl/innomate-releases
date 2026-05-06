import React from "react";
import { useTheme, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";


const apartments = [
  { id: "APT 101", today: 28.4, yesterday: 30.1, color: "#C9A35F" },
  { id: "APT 204", today: 21.6, yesterday: 20.7, color: "#4DA3FF" },
  { id: "APT 302", today: 18.9, yesterday: 19.3, color: "#3BC27F" },
  { id: "APT 405", today: 2.1, yesterday: 4.7, color: "#9CA3AF" },
];

const EnergyInsight = () => {
  const { theme } = useTheme();

  const isDark = theme.mode === "dark";

  const totalToday = 71.0;
  const totalYesterday = 74.8;

  const diff = totalToday - totalYesterday;
  const isSaved = diff < 0;

  const savedValue = Math.abs(diff).toFixed(1);
  const percent = ((Math.abs(diff) / totalYesterday) * 100).toFixed(1);

  return (
  <div
  {...elementProps("EnergyInsight_Container")}
  className="rounded-2xl p-6 shadow-sm mb-2 h-full flex flex-col"
  style={{
    backgroundColor: theme.colors.card1,
  }}
>
      {/*  HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h2
          className="font-bold"
          style={{
            color: theme.colors.textPrimary,
            fontSize: "20px", 
          }}
        >
          Energy Insight
        </h2>

        {/* % CHANGE */}
        <div
          className="px-3 py-1 rounded-full font-semibold"
          style={{
            fontSize: "13px",
            backgroundColor: isSaved
              ? theme.colors.greenHierarchy1
              : theme.colors.redSubtleBg,
            color: isSaved
              ? theme.colors.green
              : theme.colors.red,
          }}
        >
          {isSaved ? "↓" : "↑"} {percent}%
        </div>
      </div>

      {/*  MAIN SUMMARY */}
      <div className="flex items-end justify-between mb-2">
        <div>
          <p
            style={{
              fontSize: "13px",
              color: theme.colors.textSecondary,
            }}
          >
            Today Consumption
          </p>

          <h1
            style={{
              fontSize: "30px", 
              fontWeight: 800,
              color: theme.colors.textPrimary,
            }}
          >
            {totalToday} kWh
          </h1>
        </div>

        <div className="text-right">
          <p
            style={{
              fontSize: "13px",
              color: theme.colors.textSecondary,
            }}
          >
            Yesterday
          </p>

          <p
            style={{
              fontSize: "18px", 
              fontWeight: 700,
              color: theme.colors.textPrimary,
            }}
          >
            {totalYesterday} kWh
          </p>
        </div>
      </div>

      {/* ENERGY INFO */}
      <div
        className="mb-3 px-4 py-3 rounded-lg font-semibold"
        style={{
          fontSize: "14px",
          backgroundColor: isSaved
            ? theme.colors.greenHierarchy1
            : theme.colors.redSubtleBg,
          color: isSaved
            ? theme.colors.green
            : theme.colors.red,
        }}
      >
        {isSaved
          ? `You saved ${savedValue} kWh today`
          : `You used ${savedValue} kWh more than yesterday`}
      </div>

      {/*  TABLE */}
      <div className="mt-4 mb-2">

        {/* HEADER */}
        <div
          className="grid grid-cols-[110px_1fr_1fr_90px] px-3 mb-3"
          style={{
            color: theme.colors.textSecondary,
            fontSize: "13px", 
            fontWeight: 600,
          }}
        >
          <span>Apartment</span>
          <span className="text-center">Today</span>
          <span className="text-center">Yesterday</span>
          <span className="text-center">Change</span>
        </div>

        {/* ROWS */}
        <div className="space-y-2">
          {apartments.map((apt) => {
            const diff = apt.today - apt.yesterday;
            const isDown = diff < 0;

            return (
              <div
                key={apt.id}
                className="grid grid-cols-[110px_1fr_1fr_90px] px-3 py-3 rounded-lg items-center"
                style={{
                  backgroundColor: theme.colors.card2,
                }}
              >
                {/* APT */}
                <span
                  style={{
                    fontSize: "14px",
                    fontWeight: 700,
                    color: apt.color,
                  }}
                >
                  {apt.id}
                </span>

                {/* TODAY */}
                <span
                  className="text-center"
                  style={{
                    fontSize: "13px",
                    fontWeight: 600,
                    color: theme.colors.textPrimary,
                  }}
                >
                  {apt.today} kWh
                </span>

                {/* YESTERDAY */}
                <span
                  className="text-center"
                  style={{
                    fontSize: "13px",
                    color: theme.colors.textSecondary,
                  }}
                >
                  {apt.yesterday} kWh
                </span>

                {/* CHANGE */}
                <span
                  className="text-center font-semibold"
                  style={{
                    fontSize: "13px",
                    color: isDown
                      ? theme.colors.green
                      : theme.colors.red,
                  }}
                >
                  {isDown ? "↓" : "↑"} {Math.abs(diff).toFixed(1)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EnergyInsight;