import {Button, Text, View} from 'react-native';
import {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
// import {setUserDetailsDirect} from '../application_state/application_slice.js';
import {storage} from '@repo/storage';
import {setUserDetailsDirect} from '../../../../packages/shared/src/redux/application_slice.js';
import CONFIG from '../constant.js';
import crashlytics, {
  crash,
  getCrashlytics,
  log,
} from '@react-native-firebase/crashlytics';
import theme from '@innomate/theme';

const AppNavigator = () => {
  const dispatch = useDispatch();
  const userDetails = useSelector(s => s.application_state);
  useEffect(() => {
    console.log('User Details (from Redux):', userDetails);
  }, [userDetails]);

  console.log('Platform breakpoint:', theme.default.responsive);
  console.log(CONFIG.BASEURL, 'AppNavigator');
  console.log('Active theme platform:', theme.default);

  const onPressFunction = async () => {
    // const crashApp = () => {
    // crashlytics().log('Testing Crashlytics crash');
    // crashlytics().crash();
    const crashlytics = getCrashlytics();
    log(crashlytics, 'Testing Crashlytics crash');
    crash(crashlytics);
    // };
    console.log(await storage.getItem('token'));
    await storage.removeItem('token');
    console.log(await storage.getItem('token'));
    await storage.setItem('token', 'abc1234');
    dispatch(setUserDetailsDirect({username: 'Updated'}));
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
      }}>
      <Text style={{color: 'black'}}>Welcome to Unified</Text>
      <Button title="Update" onPress={() => onPressFunction()} />
    </View>
  );
};
export default AppNavigator;
