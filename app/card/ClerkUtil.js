import {NativeModules, PermissionsAndroid, Platform} from "react-native";
import Toast from "react-native-root-toast";
import Contacts from 'react-native-contacts';
import * as RequestPermissionAndroid from "../RequestPermissionAndroid";
import util from "../core/util";

//保存通讯录，传递名片数据过来
exports.AddMail = function (data) {
    if (!data) {
        return;
    }
    //displayName
    var email = data.email ? data.email : '--';
    var phone =  data.phone ? data.phone : '--';
    var company = data.company ? data.company : '--';
    var newPerson = {
        displayName: data.name,
        company:company,
        familyName: Platform.OS == "ios" ? data.name : '--',
        phoneNumbers: [{
            label: "mobile",
            number: phone,
        }],
        emailAddresses: [{
            label: "work",
            email: email,
        }],
    }
    if(Platform.OS == "android"){
        //判断是否获取了权限
       PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_CONTACTS
        ).then(() => {
           checkReadContactPermission(
               ()=>{
                   Contacts.openContactForm(newPerson, (err, contact) => {
                       if (err) throw err;
                       // contact has been saved
                   })
               }
           )
        })
    }else if(Platform.OS == "ios"){
        Contacts.openContactForm(newPerson, (err) => {
            // if (err) throw err;
            if (err == 'denied') {
                Toast.show("您已拒绝打开通讯录权限，请在设置权限中打开", {duration: Toast.durations.SHORT, position: Toast.positions.BOTTOM});
                return;
            }
        })
    }
}

var checkReadContactPermission = async (callback) => {
    let result = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
    if(result){
        if(callback){
            callback();
        }
    }else{
        if(Platform.OS === 'android'){
            RequestPermissionAndroid.checkContactsPermissions();
        }
    }
}
