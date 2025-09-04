/**
 *
 */
import React, {Component} from 'react';
import {
    View,
    DeviceEventEmitter,
    Platform,
    NativeModules,
} from 'react-native';

import PropTypes from 'prop-types';

import api from './api';

import Login from '../login/Login';
const MessageModules = NativeModules.CalendarManager;
class UserView extends Component<{}> {

    constructor(props) {
        super(props);
        let user = api.d.user;
        this.state = {user:user};
    }

    componentDidMount() {
        //收到监听
        this.listener = DeviceEventEmitter.addListener('user',this.userEvent);
    }

    componentWillUnmount(){
        // 移除监听
        this.listener.remove();
    }

    userEvent = (e) => {
        let user = api.d.user;
        this.setState({user:user});
    };

    static defaultProps = {
        view:null,
        isInnerView:false,
    };

    props : {
        view:PropTypes.func,
        isInnerView:PropTypes.bool,
    };

    render() {
        let view = null;
        let user = api.d.user;
        if(user === null){
            view = (<Login isInnerView={this.props.isInnerView}/>);
        } else {
            if(this.props.view){
                view = this.props.view();
            }
            if(view == null){
                view = (<View/>);
            }
        }
        return view;
    }
}
export default UserView;
