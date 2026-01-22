import React, { useLayoutEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";
import { useSelector } from "react-redux";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { SUB_URL } from "../../constants";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { toPascalCase } from "../helper";

const fetchChildren = async (_id) => {
  return new Promise(async (resolve) => {
    const payload = {
      method: "get",
      url: `${SUB_URL.SUB_HIERARCHY}?hierarchy_id=${_id}`,
      data: "",
    };

    const response = await apiService(payload);

    if (response?.status >= 200 && response?.status <= 299) {
      resolve(response.data?.leafHierarchy);
    }
  });
};

const ControlSelection_Component = ({ handleSelectItem }) => {
  const { app_theme } = useSelector((state) => state.App_Theme);
  const [nodes, setNodes] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const { isTablet } = useSelector((state) => state.SystemInfo);
  const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

  useLayoutEffect(() => {
    getTopHierarchy();
  }, []);

  const getTopHierarchy = async () => {
    const payload = {
      method: "get",
      url: SUB_URL.TOP_HIERARCHY,
      data: "",
    };

    const response = await apiService(payload);
    if (response?.status >= 200 && response?.status <= 299) {
      if (response?.data?.topHierarchy.length > 0) {
        const allData = [
          {
            label: `List of ${response?.data?.topHierarchy[0]?.type}`,
            options: response?.data?.topHierarchy,
            selected: null,
          },
        ];
        setNodes(allData);
      }
    }
  };

  const handleSelect = async (index, selectedItem) => {
    const currentSelected = nodes[index]?.selected;

    if (currentSelected?._id === selectedItem._id) {
      setExpandedIndex(null);
      return;
    }

    const updatedNodes = [...nodes];
    updatedNodes[index].selected = selectedItem;
    updatedNodes.splice(index + 1);
    setNodes(updatedNodes);
    setExpandedIndex(null);
    handleSelectItem(selectedItem);

    if (selectedItem?.leaf === true) {
      return;
    }

    setLoading(true);
    const children = await fetchChildren(selectedItem._id);
    setLoading(false);

    if (children.length > 0) {
      setNodes((prev) => [
        ...prev,
        {
          label: `List of ${selectedItem.name}`,
          options: children,
          selected: null,
        },
      ]);
      setExpandedIndex(index + 1);
    }
  };

  const getFinalSelectedId = () => {
    if (nodes.length === 0) return null;

    for (let i = nodes.length - 1; i >= 0; i--) {
      const node = nodes[i];
      if (node?.selected) return node.selected._id;
    }

    return nodes[0].selected?._id || null;
  };

  const submitFunc = async () => {
    var selectId = await getFinalSelectedId();
  };
  const styles = StyleSheet.create({
    radioListContainer: {},
    container: {
      flex: 1,
    },
    screenWrapper: {
      flex: 1,
    },

    flexGrowBox: {
      flex: 1,
      paddingBottom: 10,
      // backgroundColor: "red",
    },

    accordionBox: {
      gap: 2,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      // paddingTop: hpFromPx(16),
      // paddingBottom: hpFromPx(16),
      height: hpFromPx(isTablet ? 70 : 56),
      paddingLeft: wpFromPx(28),
      paddingRight: wpFromPx(22),
      // paddingHorizontal: 16,
      // paddingVertical: 16,
      // backgroundColor: "red",
      //   borderRadius: 10,
    },
    title: {
      fontSize: rfFromPx(16),
      color: "#23262A",
      fontFamily: FONT_FAMILY_BOLD,
    },
    itemContainer: {
      flexDirection: "row",
      // paddingTop: hpFromPx(16),
      // paddingBottom: hpFromPx(16),
      height: hpFromPx(58),
      paddingLeft: wpFromPx(28),
      paddingRight: wpFromPx(22),
      // paddingVertical: 12,
      // paddingHorizontal: 20,
      alignItems: "center",
      justifyContent: "space-between",

      borderRadius: 10,
    },
    itemText: {
      fontSize: rfFromPx(14),
      color: "#797979",
      // marginTop: hpFromPx(6),
      fontFamily: FONT_FAMILY_REGULAR,
    },
    radioOuter: {
      width: wpFromPx(24),
      height: wpFromPx(24),
      borderRadius: wpFromPx(12),
      borderWidth: 1,
      borderColor: PRIMARY_COLOR,
      alignItems: "center",
      justifyContent: "center",
    },
    radioOuterActive: {
      borderColor: "#c29b6b",
    },
    radioInner: {
      width: wpFromPx(16),
      height: wpFromPx(16),
      borderRadius: wpFromPx(8),
      backgroundColor: PRIMARY_COLOR,
    },
  });

  const RadioList = ({
    node,
    isExpanded,
    toggleExpand,
    onSelect,
    isFirstNode,
    isLastNode,
    app_theme,
  }) => {
    const displayData = [...node.options];

    return (
      <View
        style={[
          styles.radioListContainer,
          {
            borderTopLeftRadius: isFirstNode ? 10 : 0,
            borderTopRightRadius: isFirstNode ? 10 : 0,
            borderBottomLeftRadius: isLastNode ? 10 : 0,
            borderBottomRightRadius: isLastNode ? 10 : 0,
            overflow: "hidden",
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.header,
            {
              backgroundColor: app_theme.profileBoxColor,
            },
          ]}
          onPress={toggleExpand}
        >
          {node.selected ? (
            <Text
              style={[
                styles.title,
                {
                  color: app_theme.text,
                },
              ]}
            >
              {toPascalCase(node.selected.name)}
            </Text>
          ) : (
            <Text
              style={[
                styles.title,
                {
                  color: PRIMARY_COLOR,
                  fontSize: rfFromPx(isTablet ? 18 : 14),
                },
              ]}
            >
              {toPascalCase(node?.label)}
            </Text>
          )}
          <Icon name={isExpanded ? "chevron-up" : "chevron-down"} size={20} color="#555" />
        </TouchableOpacity>
        <View
          style={{
            gap: 2,
          }}
        >
          {isExpanded &&
            displayData.map((item, index) => {
              const isSelected = node.selected?.name === item.name;
              const isFirst = index === 0;
              const isLast = index === displayData.length - 1;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.itemContainer,
                    {
                      borderTopLeftRadius: isFirst ? 10 : 0,
                      borderTopRightRadius: isFirst ? 10 : 0,
                      borderBottomLeftRadius: isLast ? 10 : 0,
                      borderBottomRightRadius: isLast ? 10 : 0,
                      backgroundColor: app_theme.profileBoxColor,
                    },
                  ]}
                  onPress={() => onSelect(item)}
                >
                  <Text
                    style={[
                      styles.itemText,
                      {
                        color: app_theme.text,
                      },
                    ]}
                  >
                    {toPascalCase(item.name)}
                  </Text>
                  <View style={[styles.radioOuter, isSelected && styles.radioOuterActive]}>
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container]}>
      <View style={styles.screenWrapper}>
        <View style={styles.flexGrowBox}>
          <ScrollView
            contentContainerStyle={styles.accordionBox}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {nodes.length == 0 ? (
              <View style={{ paddingTop: hpFromPx(100) }}>
                <Text
                  style={{
                    color: "#797979",
                    textAlign: "center",
                    fontFamily: FONT_FAMILY_REGULAR,
                    fontSize: rfFromPx(isTablet ? 18 : 14),
                  }}
                >
                  No available data to share
                </Text>
              </View>
            ) : (
              <>
                {nodes.map((node, index) => (
                  <RadioList
                    key={node._id}
                    node={node}
                    isExpanded={expandedIndex === index}
                    toggleExpand={() =>
                      setExpandedIndex(expandedIndex === index ? null : index)
                    }
                    onSelect={(item) => {
                      handleSelect(index, item);
                    }}
                    isFirstNode={index === 0}
                    isLastNode={index === nodes.length - 1}
                    app_theme={app_theme}
                  />
                ))}
              </>
            )}
            {loading && <ActivityIndicator size="small" color="#c29b6b" />}
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

export default ControlSelection_Component;
