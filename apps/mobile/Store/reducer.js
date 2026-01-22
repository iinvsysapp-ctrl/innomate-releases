export const loginReducer = (prevState, action) => {
  switch (action.type) {
    case "RETRIEVE_TOKEN":
      // update_userDetails_locally(action.details);
      // update_associativedevice_locally(action.associative_devices);
      return {
        ...prevState,
        userToken: action.token,
        userDetails: action.details,
        guestDetails: action.guestDetails,
        associative_devices: action.associative_devices,
        guestAssociativeDevices: action.associative_devices,
        language: action.language,
        isLoading: false,
      };
    case "LOGIN":
      // update_userDetails_locally(action.details);
      // update_associativedevice_locally(action.associative_devices);
      return {
        ...prevState,
        userToken: action.token,
        userDetails: action.details,
        associative_devices: action.associative_devices,
        isLoading: false,
      };
    case "LOGOUT":
      if (prevState.userToken == "") {
        // update_userDetails_locally(null);
        // update_associativedevice_locally(null);
        return {
          ...prevState,
          userToken: null,
          isLoading: false,
          associative_devices: null,
        };
      } else {
        // update_userDetails_locally(null);
        // update_associativedevice_locally(null);
        return {
          ...prevState,
          userToken: null,
          userDetails: null,
          associative_devices: null,
          isLoading: false,
        };
      }
    case "GUESTLOGIN":
      return {
        ...prevState,
        userToken: action.token,
        userDetails: action.details,
        guestDetails: action.details,
        associative_devices: action.associative_devices,
        guestAssociativeDevices: action.associative_devices,
        isLoading: false,
      };
    case "ADDDEVICE":
     
      if (prevState.userToken == "") {
        let guest = prevState.guestDetails;
        return {
          ...prevState,
          userToken: action.token,
          guestDetails: guest,
          associative_devices: action.associative_devices,
          guestAssociativeDevices: action.associative_devices,
          isLoading: false,
        };
      } else {
        // update_userDetails_locally(action.details);
        // update_associativedevice_locally(action.associative_devices);
        return {
          ...prevState,
          userToken: action.token,
          // userDetails: action.details,
          associative_devices: action.associative_devices,
          isLoading: false,
        };
      }

    case "DELETEDEVICE":
      
      if (prevState.userToken == "") {
        let guest = prevState.guestDetails;

        return {
          ...prevState,
          userToken: action.token,
          guestDetails: guest,
          guestAssociativeDevices: action.associative_devices,
          associative_devices: action.associative_devices,
          isLoading: false,
        };
      } else {
        // update_userDetails_locally(action.details);
        // update_associativedevice_locally(action.associative_devices);
        return {
          ...prevState,
          // userToken: action.token,
          // userDetails: action.details,
          associative_devices: action.associative_devices,
          isLoading: false,
        };
      }
    case "SETONOFF":
      return {
        ...prevState,
        deviceOnOffStatus: action.setOnOFF,
      };
    case "DEVICESTATUS":
      return {
        ...prevState,
        deviceConnnectedStatus: action.deviceStatus,
      };
    case "DEVICESTATEUPDATE":
      
      if (prevState.userToken == "") {
        return {
          ...prevState,
          associative_devices: action.associative_devices,
          // guestDetails: action.details,
        };
      } else {
        // update_associativedevice_locally(action.associative_devices);

        return {
          ...prevState,
          associative_devices: action.associative_devices,
          // userDetails: action.details,
        };
      }
    case "ALLDEVICESTATE":
      // update_associativedevice_locally(action.associative_devices);
      return {
        ...prevState,
        associative_devices: action.associative_devices,
      };
    case "LANGUAGE":
      return {
        ...prevState,
        language: action.language,
      };
    case "USERDETAILS":
      // update_userDetails_locally(action.details);
      return {
        ...prevState,
        userDetails: action.details,
      };
    case "BEARER_TOKEN":
      return {
        ...prevState,
        userToken: action.token,
      };
    default:
      return prevState;
  }
};
