import { View } from "react-native";
import SkeletonPlaceholder from "react-native-skeleton-placeholder";
import { height, width } from "../../common_constants";
import { useSelector } from "react-redux";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { elementProps } from "@packages/shared";

const HomeSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			//         backgroundColor="#1E2224" // darker gray
			//   highlightColor="#23262A" // lighter shimmer
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"} // darker gray
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"} // lighter shimmer
		>
			<View
				{...elementProps("skeletonLoader_Container")}
				style={{ paddingHorizontal: 20, paddingTop: 10 }}
			>
				{/* User Name */}
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 180 : 120)}
					height={hpFromPx(30)}
					borderRadius={10}
				/>
				{/* Welcome Text */}
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 260 : 180)}
					height={hpFromPx(26)}
					borderRadius={10}
					marginTop={8}
				/>
			</View>

			{/* Top Two Cards */}
			<View
				style={{
					flexDirection: "row",
					gap: 16,
					paddingHorizontal: 20,
					marginTop: 20,
				}}
			>
				{[...Array(1)].map((_, i) => (
					<SkeletonPlaceholder.Item
						key={`top-card-${i}`}
						width="100%"
						height={hpFromPx(isTablet ? 167 : 133)}
						borderRadius={10}
					/>
				))}
			</View>
			<View style={{ paddingHorizontal: 10, marginTop: 25 }}>
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 180 : 140)}
					height={hpFromPx(28)}
					borderRadius={10}
				/>
			</View>
			<View
				style={{
					flexDirection: "row",
					gap: 16,
					paddingHorizontal: 20,
					marginTop: 20,
				}}
			>
				{[...Array(2)].map((_, i) => (
					<SkeletonPlaceholder.Item
						key={`top-card-${i}`}
						width={(width - wpFromPx(40)) / 3}
						height={hpFromPx(isTablet ? 167 : 115)}
						borderRadius={10}
					/>
				))}
			</View>

			{/* Floors List Title */}
			<View style={{ paddingHorizontal: 20, marginTop: 25 }}>
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 180 : 140)}
					height={hpFromPx(28)}
					borderRadius={10}
				/>
			</View>

			{/* Floors List Grid */}
			<SkeletonPlaceholder borderRadius={10}>
				<View
					style={{
						flexDirection: "row",
						width: "100%",
						gap: isTablet ? 20 : 16,
						marginTop: 20,
						paddingHorizontal: 20,
					}}
				>
					{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
						<View key={`skeleton-col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
							{[...Array(6)].map((_, index) => {
								const isOdd = columnIndex === 1 ? index % 2 !== 0 : index % 2 === 0;

								const Cardheight = isOdd
									? hpFromPx(isTablet ? 236 : 196)
									: hpFromPx(isTablet ? 148 : 123);

								return (
									<SkeletonPlaceholder.Item
										key={`skeleton-card-${columnIndex}-${index}`}
										height={Cardheight}
										borderRadius={10}
									/>
								);
							})}
						</View>
					))}
				</View>
			</SkeletonPlaceholder>
		</SkeletonPlaceholder>
	);
};

const FloorSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			//         backgroundColor="#1E2224" // darker gray
			//   highlightColor="#23262A" // lighter shimmer
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"} // darker gray
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"} // lighter shimmer
		>
			{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
    marginTop:hpFromPx(25),
  }}
>

  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>

  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="70%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>


  <View style={{ width: hpFromPx(30) }} />
</View> */}

			{/* Floors List Grid */}
			<SkeletonPlaceholder borderRadius={10}>
				<View
					style={{
						flexDirection: "row",
						width: "100%",
						gap: isTablet ? 20 : 16,
						marginTop: 20,
						paddingHorizontal: 20,
					}}
				>
					{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
						<View key={`skeleton-col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
							{[...Array(8)].map((_, index) => {
								const isOdd = columnIndex === 1 ? index % 2 !== 0 : index % 2 === 0;

								const Cardheight = isOdd
									? hpFromPx(isTablet ? 236 : 196)
									: hpFromPx(isTablet ? 148 : 123);

								return (
									<SkeletonPlaceholder.Item
										key={`skeleton-card-${columnIndex}-${index}`}
										height={Cardheight}
										borderRadius={10}
									/>
								);
							})}
						</View>
					))}
				</View>
			</SkeletonPlaceholder>
		</SkeletonPlaceholder>
	);
};

const RoomSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			//         backgroundColor="#1E2224" // darker gray
			//   highlightColor="#23262A" // lighter shimmer
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"} // darker gray
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"} // lighter shimmer
		>
			{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center, menu right
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
  }}
>
 
  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>

  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="50%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>

 
<View
  style={{
    // make this big enough to hold the inner rectangle
    width: hpFromPx(48),
    height: hpFromPx(48),
    justifyContent: "center",
    alignItems: "center",
  }}
>

  <View
    style={{
      overflow: "hidden", 
      borderTopLeftRadius: hpFromPx(8),
      borderBottomLeftRadius: hpFromPx(8),
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
    }}
  >

    <SkeletonPlaceholder.Item
      width={hpFromPx(84)}
      height={hpFromPx(52)}
      borderRadius={0}
    />
  </View>
</View>




</View> */}

			<SkeletonPlaceholder.Item height={height / 2} borderRadius={0} />
			{/* Floors List Grid */}
			<SkeletonPlaceholder borderRadius={10}>
				<View
					style={{
						flexDirection: "row",
						width: "100%",
						gap: isTablet ? 20 : 16,
						marginTop: 20,
						paddingHorizontal: 20,
					}}
				>
					{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
						<View key={`skeleton-col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
							{[...Array(8)].map((_, index) => {
								const Cardheight = hpFromPx(isTablet ? 236 : 196);

								return (
									<SkeletonPlaceholder.Item
										key={`skeleton-card-${columnIndex}-${index}`}
										height={Cardheight}
										borderRadius={10}
									/>
								);
							})}
						</View>
					))}
				</View>
			</SkeletonPlaceholder>
		</SkeletonPlaceholder>
	);
};

const SwitchSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			//         backgroundColor="#1E2224" // darker gray
			//   highlightColor="#23262A" // lighter shimmer
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"} // darker gray
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"} // lighter shimmer
		>
			{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center, menu right
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
  }}
>
 
  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>

  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="50%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>

 
<View
  style={{
    // make this big enough to hold the inner rectangle
    width: hpFromPx(48),
    height: hpFromPx(48),
    justifyContent: "center",
    alignItems: "center",
  }}
>

  <View
    style={{
      overflow: "hidden", 
      borderTopLeftRadius: hpFromPx(8),
      borderBottomLeftRadius: hpFromPx(8),
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
    }}
  >

    <SkeletonPlaceholder.Item
      width={hpFromPx(84)}
      height={hpFromPx(52)}
      borderRadius={0}
    />
  </View>
</View>




</View> */}
			<View style={{ paddingHorizontal: 20, marginTop: 25 }}>
				<SkeletonPlaceholder.Item height={height / 4} borderRadius={20} marginTop={40} />
			</View>
			{/* Floors List Grid */}
			<SkeletonPlaceholder borderRadius={10}>
				<View
					style={{
						flexDirection: "row",
						width: "100%",
						gap: isTablet ? 20 : 16,
						marginTop: 20,
						paddingHorizontal: 20,
					}}
				>
					{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
						<View key={`skeleton-col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
							{[...Array(8)].map((_, index) => {
								const Cardheight = hpFromPx(isTablet ? 236 : 196);

								return (
									<SkeletonPlaceholder.Item
										key={`skeleton-card-${columnIndex}-${index}`}
										height={Cardheight}
										borderRadius={10}
									/>
								);
							})}
						</View>
					))}
				</View>
			</SkeletonPlaceholder>
		</SkeletonPlaceholder>
	);
};

const RoomListSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			//         backgroundColor="#1E2224" // darker gray
			//   highlightColor="#23262A" // lighter shimmer
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"} // darker gray
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"} // lighter shimmer
		>
			{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
    
  }}
>

  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
  <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

  
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>


  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="70%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>

<View
  style={{
   
    width: hpFromPx(48),
    height: hpFromPx(48),
    justifyContent: "center",
    alignItems: "center",
  }}
>

  <View
    style={{
      overflow: "hidden", 
      borderTopLeftRadius: hpFromPx(8),
      borderBottomLeftRadius: hpFromPx(8),
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
    }}
  >

    <SkeletonPlaceholder.Item
      width={hpFromPx(84)}
      height={hpFromPx(52)}
      borderRadius={0}
    />
  </View>
</View>


  <View style={{ width: hpFromPx(30) }} />
</View> */}

			{/* Floors List Grid */}
			<SkeletonPlaceholder borderRadius={10}>
				<View
					style={{
						flexDirection: "row",
						width: "100%",
						gap: isTablet ? 20 : 16,
						marginTop: 20,
						paddingHorizontal: 20,
					}}
				>
					{[...Array(isTablet ? 2 : 1)].map((_, columnIndex) => (
						<View key={`skeleton-col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
							{[...Array(8)].map((_, index) => {
								const Cardheight = hpFromPx(isTablet ? 164 : 135);

								return (
									<SkeletonPlaceholder.Item
										key={`skeleton-card-${columnIndex}-${index}`}
										height={Cardheight}
										borderRadius={10}
									/>
								);
							})}
						</View>
					))}
				</View>
			</SkeletonPlaceholder>
		</SkeletonPlaceholder>
	);
};

const NotificationSectionSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	const itemCountPerSection = 6; // number of notifications per section
	const sections = ["Today", "Yesterday", "Last 7 Days"];

	return (
		<SkeletonPlaceholder
			borderRadius={10}
			backgroundColor={app_theme?.mode === "dark" ? "#1E2224" : "#E0E0E0"}
			highlightColor={app_theme?.mode === "dark" ? "#23262A" : "#F5F5F5"}
		>
			<View
				style={{
					paddingHorizontal: 16,
					paddingTop: hpFromPx(isTablet ? 30 : 20),
					marginTop: 30,
				}}
			>
				{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
    
  }}
>
  
  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>


  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="70%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>

  
  <View style={{ width: hpFromPx(30) }} />
</View> */}
				{sections.map((section, sIdx) => (
					<View key={`section-${sIdx}`} style={{ marginBottom: hpFromPx(20) }}>
						{/* Section Header */}
						<SkeletonPlaceholder.Item
							width={wpFromPx(isTablet ? 100 : 80)}
							height={hpFromPx(isTablet ? 20 : 16)}
							borderRadius={6}
							marginLeft={wpFromPx(isTablet ? 40 : 15)}
							marginBottom={hpFromPx(10)}
						/>

						{/* Notification Cards */}
						{[...Array(itemCountPerSection)].map((_, nIdx) => (
							<View
								key={`notification-skeleton-${sIdx}-${nIdx}`}
								style={{
									flexDirection: "row",
									paddingVertical: hpFromPx(isTablet ? 22 : 18),
									paddingHorizontal: wpFromPx(isTablet ? 50 : 10),
									marginBottom: hpFromPx(2),
									borderRadius: 10,
									backgroundColor: app_theme?.mode === "dark" ? "rgba(35,38,42,1)" : "#fff",
									alignItems: "center",
								}}
							>
								{/* Circular Icon */}
								<SkeletonPlaceholder.Item
									width={wpFromPx(isTablet ? 60 : 50)}
									height={wpFromPx(isTablet ? 60 : 50)}
									borderRadius={wpFromPx(isTablet ? 35 : 30)}
								/>

								{/* Content */}
								<View style={{ marginLeft: wpFromPx(isTablet ? 16 : 10), flex: 1 }}>
									{/* Notification Text */}
									<SkeletonPlaceholder.Item
										width="95%"
										height={hpFromPx(isTablet ? 22 : 24)}
										borderRadius={6}
									/>
									{/* Timestamp */}
									<SkeletonPlaceholder.Item
										width="30%"
										height={hpFromPx(isTablet ? 14 : 12)}
										borderRadius={6}
										marginTop={hpFromPx(6)}
									/>
								</View>
							</View>
						))}
					</View>
				))}
			</View>
		</SkeletonPlaceholder>
	);
};
const NotificationListSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	const itemCountPerSection = 6; // number of notifications per section
	const sections = ["Today", "Yesterday", "Last 7 Days"];

	return (
		<SkeletonPlaceholder
			borderRadius={10}
			backgroundColor={app_theme?.mode === "dark" ? "#1E2224" : "#E0E0E0"}
			highlightColor={app_theme?.mode === "dark" ? "#23262A" : "#F5F5F5"}
		>
			<View
				style={{
					paddingHorizontal: 16,
					paddingTop: hpFromPx(isTablet ? 30 : 20),
					// marginTop: 10,
				}}
			>
				{/* Page Title */}
				{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
    
  }}
>
 
  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
  
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

    
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>

  
  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="70%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>

  
  <View style={{ width: hpFromPx(30) }} />
</View> */}

				{/* Tabs (Users, Devices) */}
				<View
					style={{
						flexDirection: "row",
						justifyContent: "space-between",
						width: "70%",
						alignSelf: "center",
						marginBottom: hpFromPx(60),
						marginTop: hpFromPx(20),
					}}
				>
					<SkeletonPlaceholder.Item
						width="45%"
						height={hpFromPx(isTablet ? 30 : 20)}
						borderRadius={6}
					/>
					<SkeletonPlaceholder.Item
						width="45%"
						height={hpFromPx(isTablet ? 30 : 20)}
						borderRadius={6}
					/>
				</View>

				{/* Sections + Notifications */}
				{/* <NotificationSectionSkeleton
          isTablet={isTablet}
          app_theme={app_theme}
          wpFromPx={wpFromPx}
          hpFromPx={hpFromPx}
        /> */}

				{sections.map((section, sIdx) => (
					<View key={`section-${sIdx}`} style={{ marginBottom: hpFromPx(20) }}>
						{/* Section Header */}
						<SkeletonPlaceholder.Item
							width={wpFromPx(isTablet ? 100 : 80)}
							height={hpFromPx(isTablet ? 20 : 16)}
							borderRadius={6}
							marginLeft={wpFromPx(isTablet ? 40 : 15)}
							marginBottom={hpFromPx(10)}
						/>

						{/* Notification Cards */}
						{[...Array(itemCountPerSection)].map((_, nIdx) => (
							<View
								key={`notification-skeleton-${sIdx}-${nIdx}`}
								style={{
									flexDirection: "row",
									paddingVertical: hpFromPx(isTablet ? 22 : 18),
									paddingHorizontal: wpFromPx(isTablet ? 50 : 10),
									marginBottom: hpFromPx(2),
									borderRadius: 10,
									backgroundColor: app_theme?.mode === "dark" ? "rgba(35,38,42,1)" : "#fff",
									alignItems: "center",
								}}
							>
								{/* Circular Icon */}
								<SkeletonPlaceholder.Item
									width={wpFromPx(isTablet ? 60 : 50)}
									height={wpFromPx(isTablet ? 60 : 50)}
									borderRadius={wpFromPx(isTablet ? 35 : 30)}
								/>

								{/* Content */}
								<View style={{ marginLeft: wpFromPx(isTablet ? 16 : 10), flex: 1 }}>
									{/* Notification Text */}
									<SkeletonPlaceholder.Item
										width="95%"
										height={hpFromPx(isTablet ? 22 : 24)}
										borderRadius={6}
									/>
									{/* Timestamp */}
									<SkeletonPlaceholder.Item
										width="30%"
										height={hpFromPx(isTablet ? 14 : 12)}
										borderRadius={6}
										marginTop={hpFromPx(6)}
									/>
								</View>
							</View>
						))}
					</View>
				))}
			</View>
		</SkeletonPlaceholder>
	);
};

const AnalyticsSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={30}
			backgroundColor={app_theme.mode == "dark" ? "#1E2224" : "#E0E0E0"}
			highlightColor={app_theme.mode == "dark" ? "#23262A" : "#F5F5F5"}
		>
			<View style={{ padding: wpFromPx(20), gap: hpFromPx(20), marginTop: hpFromPx(20) }}>
				{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
    
  }}
>

  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

  
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>


  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="70%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>

  
  <View style={{ width: hpFromPx(30) }} />
</View> */}

				{/* <SkeletonPlaceholder.Item
          width="50%"
          height={hpFromPx(isTablet ? 34 : 30)}
          borderRadius={6}
          alignSelf="center"
          marginBottom={hpFromPx(20)}
        /> */}

				{/* Middle: Full Width Rectangular Bar */}
				<SkeletonPlaceholder.Item
					width="100%"
					height={hpFromPx(isTablet ? 60 : 55)}
					borderRadius={20}
				/>
				{/* Top Row: 2 Rectangular Cards */}
				<View style={{ flexDirection: "row", gap: wpFromPx(16) }}>
					<SkeletonPlaceholder.Item
						flex={1}
						height={hpFromPx(isTablet ? 120 : 110)}
						borderRadius={20}
					/>
					{/* <SkeletonPlaceholder.Item
            flex={1}
            height={hpFromPx(isTablet ? 120 : 110)}
            borderRadius={10}
          /> */}
				</View>

				{/* Bottom: Large Box */}
				<SkeletonPlaceholder.Item
					width="100%"
					height={hpFromPx(isTablet ? 400 : 500)}
					borderRadius={20}
				/>
			</View>
		</SkeletonPlaceholder>
	);
};

const SettingsSkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx, itemCount }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"}
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"}
		>
			<View style={{ padding: wpFromPx(20), gap: hpFromPx(20), marginTop: hpFromPx(20) }}>
				{/* <View
  style={{
    flexDirection: "row",
    alignItems: "center", // vertical center
    justifyContent: "space-between", // keeps arrow left, bar center
    paddingHorizontal: hpFromPx(16),
    marginBottom: hpFromPx(20),
    
  }}
>
  
  <View
    style={{
      width: hpFromPx(28),
      height: hpFromPx(28),
      justifyContent: "center",
      alignItems: "center",
    }}
  >
   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "-45deg" }],
        top: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>

   
    <View
      style={{
        position: "absolute",
        transform: [{ rotate: "45deg" }],
        bottom: hpFromPx(8),
      }}
    >
      <SkeletonPlaceholder.Item
        width={hpFromPx(18)}
        height={hpFromPx(3)}
        borderRadius={2}
      />
    </View>
  </View>


  <View style={{ flex: 1, alignItems: "center" }}>
    <SkeletonPlaceholder.Item
      width="70%"
      height={hpFromPx(isTablet ? 34 : 30)}
      borderRadius={6}
    />
  </View>

  
  <View style={{ width: hpFromPx(30) }} />
</View> */}

				{/* Middle: Full Width Rectangular Bar */}
				<SkeletonPlaceholder.Item
					width="100%"
					height={hpFromPx(isTablet ? 100 : 95)}
					borderRadius={10}
				/>
				{/* Middle: Full Width Rectangular Bar */}
				<SkeletonPlaceholder.Item
					width="100%"
					height={hpFromPx(isTablet ? 200 : 150)}
					borderRadius={10}
				/>

				{/* Bottom: Large Box */}
				{/* <SkeletonPlaceholder.Item
          width="100%"
          height={hpFromPx(isTablet ? 350 : 250)}
          borderRadius={10}
        /> */}

				{/* Bottom: Large Box divided into 4 parts */}
				<SkeletonPlaceholder.Item
					width="100%"
					height={hpFromPx(isTablet ? 350 : 250)}
					borderRadius={10}
				>
					{[...Array(itemCount)].map((_, index) => (
						<SkeletonPlaceholder.Item
							key={index}
							width="100%"
							height={hpFromPx(isTablet ? 80 : 55)} // 4 equal parts
							borderRadius={8}
							marginBottom={index < 3 ? hpFromPx(3) : 0} // gap except last
						/>
					))}
				</SkeletonPlaceholder.Item>

				{/* Bottom Section: Render dynamically based on menuItems */}
				{/* <SkeletonPlaceholder.Item
          width="100%"
          borderRadius={10}
        > */}
				{/* {[...Array(itemCount)].map((_, index) => (
            <SkeletonPlaceholder.Item
              key={index}
              width="100%"
              height={hpFromPx(isTablet ? 80 : 55)}
              borderRadius={8}
              marginBottom={index < itemCount - 1 ? hpFromPx(3) : 0}
            />    
          ))} */}
				{/* {menuItems.map((_, index) => (
         <SkeletonPlaceholder.Item
         key={index}
          width="100%"
          height={hpFromPx(isTablet ? 80 : 55)}
           borderRadius={8}
           marginBottom={index < menuItems.length - 1 ? hpFromPx(3) : 0}
          />
        ))}

        </SkeletonPlaceholder.Item> */}
			</View>
		</SkeletonPlaceholder>
	);
};

const CARD_WIDTH = (width - 48) / 2;

const AprtmantLoader = ({ itemCount = 8, isTablet, wpFromPx, hpFromPx, app_theme }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			backgroundColor={app_theme?.mode === "dark" ? "#1E2224" : "#E0E0E0"}
			highlightColor={app_theme?.mode === "dark" ? "#23262A" : "#F5F5F5"}
		>
			<View
				style={{
					flexDirection: "row",
					width: "100%",
					gap: isTablet ? 20 : 16,
					paddingHorizontal: 20,
				}}
			>
				{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
					<View key={`skeleton-col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
						{[...Array(Math.ceil(itemCount / (isTablet ? 3 : 2)))].map((_, index) => {
							// Alternate pattern: middle column opposite to side columns
							const isOdd = columnIndex === 1 ? index % 2 !== 0 : index % 2 === 0;

							const cardHeight = isOdd
								? hpFromPx(isTablet ? 236 : 196) // Big card
								: hpFromPx(isTablet ? 148 : 123); // Small card

							return (
								<SkeletonPlaceholder.Item
									key={`skeleton-card-${columnIndex}-${index}`}
									height={cardHeight}
									borderRadius={16}
								/>
							);
						})}
					</View>
				))}
			</View>
		</SkeletonPlaceholder>
	);
};

const DeviceList = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			//         backgroundColor="#1E2224" // darker gray
			//   highlightColor="#23262A" // lighter shimmer
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"} // darker gray
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"} // lighter shimmer
		>
			{/* <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 180 : 120)}
					height={hpFromPx(30)}
					borderRadius={10}
				/>
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 260 : 180)}
					height={hpFromPx(26)}
					borderRadius={10}
					marginTop={8}
				/>
			</View> */}

			{/* Top Two Cards */}
			<View
				style={{
					flexDirection: "row",
					gap: 16,
					paddingHorizontal: 10,
					marginTop: 10,
				}}
			>
				{[...Array(1)].map((_, i) => (
					<SkeletonPlaceholder.Item
						key={`top-card-${i}`}
						width="100%"
						height={hpFromPx(isTablet ? 97 : 63)}
						borderRadius={10}
					/>
				))}
			</View>
			<View style={{ paddingHorizontal: 10, marginTop: 10, flexDirection: "row", gap: 10 }}>
				{[...Array(3)].map((_, i) => (
					<SkeletonPlaceholder.Item
						width={wpFromPx(isTablet ? 160 : 120)}
						height={hpFromPx(48)}
						borderRadius={10}
					/>
				))}
			</View>
			{[...Array(2)].map((_, i) => (
				<>
					<View style={{ paddingHorizontal: 10, marginTop: 25, flexDirection: "row", gap: 10 }}>
						{/* {[...Array(3)].map((_, i) => ( */}
						<SkeletonPlaceholder.Item
							width={wpFromPx(isTablet ? 240 : 200)}
							height={hpFromPx(28)}
							borderRadius={10}
						/>
						{/* ))} */}
					</View>
					<View
						style={{
							flexDirection: "column",
							gap: 10,
							paddingHorizontal: 10,
							marginTop: 10,
						}}
					>
						{[...Array(4)].map((_, i) => (
							<SkeletonPlaceholder.Item
								key={`top-card-${i}`}
								width={wpFromPx(isTablet ? 440 : 400)}
								height={hpFromPx(isTablet ? 132 : 80)}
								borderRadius={10}
							/>
						))}
					</View>
				</>
			))}
		</SkeletonPlaceholder>
	);
};

const OTASkeleton = ({ isTablet, app_theme, wpFromPx, hpFromPx }) => {
	return (
		<SkeletonPlaceholder
			borderRadius={10}
			//         backgroundColor="#1E2224" // darker gray
			//   highlightColor="#23262A" // lighter shimmer
			backgroundColor={app_theme?.mode == "dark" ? "#1E2224" : "#E0E0E0"} // darker gray
			highlightColor={app_theme?.mode == "dark" ? "#23262A" : "#F5F5F5"} // lighter shimmer
		>
			{/* <View style={{ paddingHorizontal: 20, paddingTop: 10 }}>
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 180 : 120)}
					height={hpFromPx(30)}
					borderRadius={10}
				/>
				<SkeletonPlaceholder.Item
					width={wpFromPx(isTablet ? 260 : 180)}
					height={hpFromPx(26)}
					borderRadius={10}
					marginTop={8}
				/>
			</View> */}

			{/* Top Two Cards */}
			<View
				style={{
					flexDirection: "row",
					gap: 16,
					paddingHorizontal: 10,
					marginTop: 10,
				}}
			>
				{[...Array(1)].map((_, i) => (
					<SkeletonPlaceholder.Item
						key={`top-card-${i}`}
						width="100%"
						height={hpFromPx(isTablet ? 97 : 63)}
						borderRadius={10}
					/>
				))}
			</View>
			<View style={{ paddingHorizontal: 10, marginTop: 20, flexDirection: "row", gap: 10 }}>
				{[...Array(1)].map((_, i) => (
					<SkeletonPlaceholder.Item width="100%" height={hpFromPx(110)} borderRadius={30} />
				))}
			</View>
			<View style={{ paddingHorizontal: 10, marginTop: 10, flexDirection: "row", gap: 10 }}>
				{[...Array(1)].map((_, i) => (
					<SkeletonPlaceholder.Item width="100%" height={hpFromPx(160)} borderRadius={30} />
				))}
			</View>
			<View
				style={{
					paddingHorizontal: 10,
					marginTop: 25,
					flexDirection: "row",
					gap: 10,
					justifyContent: "space-between",
				}}
			>
				{[...Array(2)].map((_, i) => (
					<SkeletonPlaceholder.Item
						width={wpFromPx(isTablet ? 100 : 100)}
						height={hpFromPx(40)}
						borderRadius={10}
					/>
				))}
			</View>
			<View style={{ paddingHorizontal: 10, marginTop: 20, flexDirection: "row", gap: 10 }}>
				{[...Array(1)].map((_, i) => (
					<SkeletonPlaceholder.Item width="100%" height={hpFromPx(110)} borderRadius={30} />
				))}
			</View>
			<View
				style={{
					paddingHorizontal: 10,
					marginTop: 25,
					flexDirection: "row",
					gap: 10,
					justifyContent: "space-around",
				}}
			>
				{[...Array(2)].map((_, i) => (
					<SkeletonPlaceholder.Item
						width={wpFromPx(190)}
						height={hpFromPx(100)}
						borderRadius={10}
					/>
				))}
			</View>
			<View
				style={{
					paddingHorizontal: 10,
					marginTop: 25,
					flexDirection: "row",
					gap: 10,
					justifyContent: "space-around",
				}}
			>
				{[...Array(2)].map((_, i) => (
					<SkeletonPlaceholder.Item
						width={wpFromPx(190)}
						height={hpFromPx(100)}
						borderRadius={10}
					/>
				))}
			</View>
			<View
				style={{
					justifyContent: "center",
					flexDirection: "row",
					gap: 16,
					paddingHorizontal: 10,
					marginTop: 10,
				}}
			>
				{[...Array(1)].map((_, i) => (
					<SkeletonPlaceholder.Item
						key={`top-card-${i}`}
						width="95%"
						height={hpFromPx(isTablet ? 97 : 63)}
						borderRadius={30}
					/>
				))}
			</View>
		</SkeletonPlaceholder>
	);
};

const SkeletonLoader = ({ type, itemCount }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { wpFromPx, hpFromPx } = useResponsive();
	const skeletonMap = {
		home: (
			<HomeSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		floor: (
			<FloorSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		room: (
			<RoomSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		roomlist: (
			<RoomListSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		notification: (
			<NotificationListSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		analytics: (
			<AnalyticsSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
			/>
		),
		settings: (
			<SettingsSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
				// menuItems={menuItems}
			/>
		),
		skeletonlist: (
			<NotificationSectionSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		AprtmantLoader: (
			<AprtmantLoader
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		switch: (
			<SwitchSkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		devicelist: (
			<DeviceList
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
		ota: (
			<OTASkeleton
				isTablet={isTablet}
				app_theme={app_theme}
				wpFromPx={wpFromPx}
				hpFromPx={hpFromPx}
				itemCount={itemCount}
			/>
		),
	};

	return skeletonMap[type] || <DefaultSkeleton />;
};

export default SkeletonLoader;
