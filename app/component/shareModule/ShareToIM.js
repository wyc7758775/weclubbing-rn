import React,{ Component } from 'react'
import {
    DeviceEventEmitter,
    View
} from 'react-native'
import NavView from "../../core/NavView"
import api from "../../core/api";

export default class ShareToIM extends NavView {
    render () {
        return (
            <View/>
        )
    }
    navIM = (data) => {
        let userCode = api.d.user && api.d.user.code ? api.d.user.code : '';
        data['userCode'] = userCode;
        if(api.d.user){
            this.openView('shareIm',{data:data});
            // goBackKey
            let navData = {
                ...data
            }
        }else{
            this.openView("Login")
        }

        // this.props.navigation.goBack('');
    }
}
