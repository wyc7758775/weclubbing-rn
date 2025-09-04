import {NativeModules, Platform} from "react-native";

if(Platform.OS === 'android') {
    exports.checkAllPermissions = NativeModules.RequestPermission.checkAllPermissions;
    exports.checkLocationPermissions = NativeModules.RequestPermission.checkLocationPermissions;
    exports.checkCameraPermissions = NativeModules.RequestPermission.checkCameraPermissions;
    exports.checkContactsPermissions = NativeModules.RequestPermission.checkContactsPermissions;
    exports.checkContactsPermissionsIsAllow = NativeModules.RequestPermission.checkContactsPermissionsIsAllow;
}
