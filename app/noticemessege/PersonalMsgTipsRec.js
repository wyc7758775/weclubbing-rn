/**
 *
 */
import React, {PureComponent} from 'react';
import {DeviceEventEmitter, Image, TouchableOpacity, View} from "react-native";
import {connect} from "react-redux";
import api from "../core/api";
import service from "./api";

class PersonalMsgTipsRec extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.messageUnReadCountReq()
    }

    componentDidMount(){
    }

    messageUnReadCountReq = () => {
        const { dispatch } = this.props;
        if (api.d.user) {
            service.getPersonalMessageTips(dispatch);
        }
    }

    render() {
        return (
            <View style={{height:0}}/>
        );
    }
}

const mapStateToProps = (state) => {
    const { data } = state
    return {
        personalMsgTips:data,
    }

}
export default connect(mapStateToProps)(PersonalMsgTipsRec);
