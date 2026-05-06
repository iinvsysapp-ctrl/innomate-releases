import React, { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { useTheme, elementProps } from "@packages/shared";
import { FONT } from "../../config/fontConfig";


const todayData = [
  { time: "12 AM", a1: 1.2, a2: 0.8, a3: 0.7, a4: 0.2 },
  { time: "2 AM", a1: 0.8, a2: 0.6, a3: 0.5, a4: 0.2 },
  { time: "4 AM", a1: 0.7, a2: 0.5, a3: 0.4, a4: 0.2 },
  { time: "6 AM", a1: 1.4, a2: 1.0, a3: 0.9, a4: 0.2 },
  { time: "8 AM", a1: 2.8, a2: 2.1, a3: 1.8, a4: 0.2 },
  { time: "10 AM", a1: 3.1, a2: 2.3, a3: 2.0, a4: 0.2 },
  { time: "12 PM", a1: 3.4, a2: 2.5, a3: 2.1, a4: 0.2 },
  { time: "2 PM", a1: 2.8, a2: 2.0, a3: 1.8, a4: 0.2 },
  { time: "4 PM", a1: 2.7, a2: 2.0, a3: 1.7, a4: 0.2 },
  { time: "6 PM", a1: 2.2, a2: 1.6, a3: 1.4, a4: 0.2 },
  { time: "8 PM", a1: 3.4, a2: 2.8, a3: 2.4, a4: 0.2 },
  { time: "10 PM", a1: 1.6, a2: 1.2, a3: 1.0, a4: 0.2 },
];

/* Derived Data */
const yesterdayData = todayData.map((d) => ({
  ...d,
  a1: d.a1 * 0.8,
  a2: d.a2 * 0.9,
  a3: d.a3 * 0.88,
  a4: d.a4 * 0.95,
}));

const avgData = todayData.map((d) => ({
  ...d,
  a1: d.a1 * 0.85,
  a2: d.a2 * 0.88,
  a3: d.a3 * 0.9,
  a4: d.a4 * 0.92,
}));

/*  Overall Calculation */
const getOverall = (data) =>
  data.map((d) => ({
    time: d.time,
    total: d.a1 + d.a2 + d.a3 + d.a4,
  }));

const overallToday = getOverall(todayData);
const overallYesterday = getOverall(yesterdayData);
const overallAvg = getOverall(avgData);

/* ------------------ COMPONENT ------------------ */

const HourlyEnergyConsumption = () => {
  const { theme } = useTheme();

  const [range, setRange] = useState("today");
  const [view, setView] = useState("apartment");

  
  const getChartData = () => {
    if (view === "overall") {
      switch (range) {
        case "yesterday":
          return overallYesterday;
        case "7day":
          return overallAvg;
        default:
          return overallToday;
      }
    } else {
      switch (range) {
        case "yesterday":
          return yesterdayData;
        case "7day":
          return avgData;
        default:
          return todayData;
      }
    }
  };

  const data = getChartData();

  return (
    <div
      {...elementProps("HourlyEnergyConsumption_Container")}
      className="rounded-2xl p-5 shadow-sm"
      style={{ backgroundColor: theme.colors.card1 }}
    >
      {/* HEADER */}
      <div className="flex items-center justify-between mb-4">
        <h2
          style={{
            color: theme.colors.textPrimary,
            fontSize: FONT.LARGE,
            fontWeight: 700,
          }}
        >
          Hourly Energy Trend
        </h2>

        <div className="flex items-center gap-3">
          
          {/* VIEW DROPDOWN */}
          <select
            value={view}
            onChange={(e) => setView(e.target.value)}
            className="px-2 py-1 rounded-md text-[11px]"
            style={{
              backgroundColor: theme.colors.card2,
              color: theme.colors.textPrimary,
              border: `1px solid ${theme.colors.border}`,
            }}
          >
            <option value="apartment">Apartments</option>
            <option value="overall">Overall</option>
          </select>

          {/* RANGE TOGGLE */}
          <div className="flex gap-2">
            {["today", "yesterday", "7day"].map((item) => (
              <button
                key={item}
                {...elementProps(`HourlyEnergyConsumption_RangeButton_${item}`)}
                onClick={() => setRange(item)}
                className="px-3 py-1 rounded-full text-[11px]"
                style={{
                  backgroundColor:
                    range === item
                      ? theme.colors.primaryBrand
                      : theme.colors.card2,
                  color:
                    range === item
                      ? "#fff"
                      : theme.colors.textSecondary,
                }}
              >
                {item === "today"
                  ? "Today"
                  : item === "yesterday"
                  ? "Yesterday"
                  : "7-day avg"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CHART */}
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            
            {/* GRID */}
            <CartesianGrid
              stroke={theme.colors.divider1}
              strokeDasharray="3 3"
              vertical={false}
            />

            {/* X AXIS */}
            <XAxis
              dataKey="time"
              tick={{ fontSize: 11, fill: theme.colors.textSecondary }}
              axisLine={false}
              tickLine={false}
            />

            {/* Y AXIS */}
            <YAxis
              tick={{ fontSize: 11, fill: theme.colors.textSecondary }}
              axisLine={false}
              tickLine={false}
            />

            {/* TOOLTIP */}
            <Tooltip
              contentStyle={{
                borderRadius: "8px",
                border: `1px solid ${theme.colors.divider1}`,
                fontSize: "12px",
              }}
            />

            {/* CONDITION BASED CHART */}
            {view === "apartment" ? (
              <>
                <Line
                  type="monotone"
                  dataKey="a1"
                  stroke="#C9A35F"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="a2"
                  stroke="#4DA3FF"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="a3"
                  stroke="#3BC27F"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="a4"
                  stroke="#9CA3AF"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  strokeDasharray="4 4"
                />
              </>
            ) : (
              <Line
                type="monotone"
                dataKey="total"
                stroke={theme.colors.primaryBrand}
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* LEGEND */}
      <div className="mt-4 text-[11px]">
        {view === "apartment" ? (
          <div className="flex gap-5">
            <LegendItem color="#C9A35F" label="Apt 101" />
            <LegendItem color="#4DA3FF" label="Apt 204" />
            <LegendItem color="#3BC27F" label="Apt 302" />
            <LegendItem color="#9CA3AF" label="Apt 405" />
          </div>
        ) : (
          <LegendItem
            color={theme.colors.primaryBrand}
            label="Total Building Consumption"
          />
        )}
      </div>
    </div>
  );
};

/* LEGEND */
const LegendItem = ({ color, label }) => (
  <div className="flex items-center gap-2">
    <span className="w-3 h-[2px]" style={{ backgroundColor: color }} />
    <span>{label}</span>
  </div>
);

export default HourlyEnergyConsumption;