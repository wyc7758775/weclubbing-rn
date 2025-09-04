/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Animated, Dimensions, Easing, TouchableOpacity} from "react-native";
import press from '../core/press';
import styles from "../core/styles";

const {width, height} = Dimensions.get('window');
const durTime = 300;

class CustomPopupWindow extends Component<{}> {

    constructor(props) {
        super(props);
        this.bHide = true;
        this.refresh = false;
        this.state = {
            opacity: new Animated.Value(0),
            bShow:false,
            content:'0',
        };
    }

    static defaultProps = {
        children:null,
        visible:false,
        onClose:null,
        backgroundColor:'#00000066',
        mOpacity:0.1,
    };

    props : {
        children:any,
        visible:PropTypes.bool,
        onClose:PropTypes.func,
        backgroundColor:any,
        mOpacity:PropTypes.number,
    };

    componentDidUpdate(){
        if (this.bHide == false && this.refresh == true){
            this.show();
            this.refresh = false;
        }
    }

    show = () => {
        this.bHide = false;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 1,
                }
            ),
        ]).start();
    }

    hide = () => {
        this.bHide = true;
        Animated.parallel([
            Animated.timing(
                this.state.opacity,
                {
                    easing: Easing.linear,
                    duration: durTime,
                    toValue: 0,
                }
            ),
        ]).start(()=>{
            this._refresh();
        });
    }

    showPopup = () =>{
        if(this.bHide){
            this.bHide = false;
            this._refresh();
        }else{
            this.hide();
        }
    }

    _refresh = () =>{
        this.refresh = true;
        this.setState({bShow:!this.state.bShow, content:'0'});
    }

    onClose = () => {
        if(this.props.onClose){
            this.props.onClose();
        }
    }

    render() {
        if (this.bHide){
            return null;
        }
        this.bHide = false;

        return (
            <Animated.View style={[{opacity:this.state.opacity}]}>
                <TouchableOpacity style={[styles.container, styles.middle, {backgroundColor:'#8F8F8F70', height:height}]} onPress={press.onPress( ()=>{ this.showPopup(); } )}>
                    {this.props.children}
                </TouchableOpacity>
            </Animated.View>
        );
    }
}
export default CustomPopupWindow;