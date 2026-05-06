import React from "react";
import { useTheme, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";

const apartments = [
  {
    id: "APT 101",
    energy: "28.4 kWh",
    devices: "18/21",
    monthly: "620 kWh",
    alerts: "1 warn",
    rank: 3,
    color: "#C9A35F",
  },
  {
    id: "APT 204",
    energy: "21.6 kWh",
    devices: "14/21",
    monthly: "480 kWh",
    alerts: "1 warn",
    rank: 2,
    color: "#4DA3FF",
  },
  {
    id: "APT 302",
    energy: "18.9 kWh",
    devices: "15/21",
    monthly: "320 kWh",
    alerts: "1 crit",
    rank: 1,
    color: "#3BC27F",
  },
  {
    id: "APT 405",
    energy: "2.1 kWh",
    devices: "2/21",
    monthly: "52 kWh",
    alerts: "0",
    rank: "-",
    color: "#9CA3AF",
  },
];

const BMSApartmentComparison = () => {
  const { theme } = useTheme();

  const isDark = theme.mode === "dark";

  return (
    <div
  {...elementProps("BMSApartmentComparison_Container")}
  className="rounded-2xl p-6 shadow-sm mb-4 h-full flex flex-col"
  style={{
    backgroundColor: theme.colors.card1,
  }}
>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h2
          className="font-bold text-[16px] md:text-[20px]"
          style={{ color: theme.colors.textPrimary }}
        >
          Apartment Comparison
        </h2>
      </div>

      {/*  CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {apartments.map((apt) => (
          <div
            key={apt.id}
            className="rounded-xl px-3 py-3 hover:shadow-md transition-all"
            style={{
              backgroundColor: theme.colors.card2,
              borderTop: `2px solid ${apt.color}`,
            }}
          >
            {/* Apartment Name */}
            <div
              className="text-[12px] md:text-[14px]"
              style={{
                color: apt.color,
                fontWeight: 700,
              }}
            >
              {apt.id}
            </div>

            {/* ENERGY */}
            <div className="mt-2">
              <p
                className="text-[10px] md:text-[11px]"
                style={{ color: theme.colors.textSecondary }}
              >
                ENERGY
              </p>

              {/* GREEN HIGHLIGHT */}
              <p
                className="text-[18px] md:text-[20px]"
                style={{
                  fontWeight: 800,
                  color: theme.colors.green,
                }}
              >
                {apt.energy}
              </p>
            </div>

            {/* DEVICES */}
            <div className="mt-1">
              <p
                className="text-[10px] md:text-[11px]"
                style={{ color: theme.colors.textSecondary }}
              >
                DEVICES
              </p>

              <p
                className="text-[12px] md:text-[13px] font-medium"
                style={{ color: theme.colors.textPrimary }}
              >
                {apt.devices}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">

          {/* HEADER */}
          <div
            className="grid grid-cols-[120px_repeat(4,1fr)] px-3 py-3 rounded-md mb-2"
            style={{
              backgroundColor: theme.colors.card2,
            }}
          >
            <span
              className="text-[13px] md:text-[14px]"
              style={{ color: theme.colors.textSecondary }}
            >
              Apartment
            </span>

            {apartments.map((apt) => (
              <span
                key={apt.id}
                className="text-center text-[14px] md:text-[15px] font-bold"
                style={{ color: apt.color }}
              >
                {apt.id.replace("APT ", "")}
              </span>
            ))}
          </div>

          {/* ROWS */}
          {[
            { label: "Monthly", key: "monthly" },
            { label: "Alerts", key: "alerts" },
            { label: "Rank", key: "rank", isBadge: true },
          ].map((row, i) => (
            <div
              key={i}
              className="grid grid-cols-[120px_repeat(4,1fr)] px-3 py-3 mb-2 rounded-md"
              style={{
                backgroundColor: theme.colors.card2,
              }}
            >
              {/* Label */}
              <span
                className="text-[13px] md:text-[14px] font-semibold"
                style={{ color: theme.colors.textPrimary }}
              >
                {row.label}
              </span>

              {/* Values */}
              {apartments.map((apt) => (
                <span key={apt.id} className="text-center">
                  {row.isBadge ? (
                    <span
                      className="px-3 py-[3px] rounded-full text-[11px]"
                      style={{
                        backgroundColor: isDark
                          ? theme.colors.card3
                          : theme.colors.background,
                        color: theme.colors.textPrimary,
                      }}
                    >
                      {apt[row.key]}
                    </span>
                  ) : (
                    <span
                      className="text-[13px] md:text-[14px] font-medium"
                      style={{
                        color:
                          row.key === "alerts"
                            ? apt.alerts.includes("crit")
                              ? theme.colors.red
                              : apt.alerts.includes("warn")
                              ? theme.colors.yellow
                              : theme.colors.textPrimary
                            : theme.colors.textPrimary,
                      }}
                    >
                      {apt[row.key]}
                    </span>
                  )}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BMSApartmentComparison;