/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Modal,TouchableOpacity} from "react-native";
import press from '../core/press';

class PopupWindow extends Component<{}> {

    constructor(props) {
        super(props);
    }

    static defaultProps = {
        children:null,
        visible:false,
        onClose:null,
        // backgroundColor:'#00000066',
        backgroundColor: 'rgba(10, 10, 10, 0.8)',
        mOpacity: 1,
    };

    props : {
        children:any,
        visible:PropTypes.bool,
        onClose:PropTypes.func,
        backgroundColor:any,
        mOpacity:PropTypes.number,
    };

    onClose = () => {
        if(this.props.onClose){
            this.props.onClose();
        }
    }

    render() {
        return (
            <Modal transparent={true}
                   hardwareAccelerated={true}
                   visible={this.props.visible}
                   supportedOrientations={['portrait', 'landscape']}
                   animationType={'fade'}
                   onDismiss={this.onClose}
                   onRequestClose={this.onClose}>
                <TouchableOpacity style={{flex:1,backgroundColor:  this.props.backgroundColor, justifyContent: 'center',alignItems: 'center', }} onPress={press.onPress(this.onClose)} activeOpacity={this.props.mOpacity}>
                    {this.props.children}
                </TouchableOpacity>
            </Modal>
        );
    }
}
export default PopupWindow;
