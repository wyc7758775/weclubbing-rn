import React,{Component} from "react";
import {View,TouchableOpacity} from "react-native";
import PopupDialog ,{SlideAnimation,DialogTitle,}from 'react-native-popup-dialog';
import styles from "../core/styles";
import press from '../core/press';
import TextView from "./TextView";
class DialogView extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            dialogShow: false,
            title:'',
            content:'',
        }

    }
    static defaultProps = {
        title:'标题',
        content:'内容',
        width:0.7,
        height: 0.3,
        cancelCallback:null,
        confirmCallback:null,
        touchDismiss:false,
    };

    props : {
        title:PropTypes.string,
        content:PropTypes.string,
        width:PropTypes.number,
        height:PropTypes.number,
        cancelCallback:PropTypes.func,
        confirmCallback:PropTypes.func,
        touchDismiss:PropTypes.bool,

    };

    show = () =>{
        this.mDialog.show();
    }
    dismiss = () =>{
        this.mDialog.dismiss();
    }
    setTitle = (title) =>{
        this.setState({title:title});
    }
    setContent = (content) =>{
        this.setState({content:content})
    }
    dDismiss = () =>{
        if(this.props.cancelCallback)
            this.props.cancelCallback();
        this.mDialog.dismiss();
    }

    dConfirm = () =>{
        if(this.props.confirmCallback)
            this.props.confirmCallback();
        this.mDialog.dismiss();
    }

    render() {
        const slideAnimation = new SlideAnimation({
            slideFrom: 'bottom',
        });
        let title = this.state.title? this.state.title :this.props.title;
        let content = this.state.content? this.state.content :this.props.content;

        return (
            <PopupDialog ref={(mDialog) => {this.mDialog = mDialog; }} dialogTitle={<DialogTitle title={title} />} dialogAnimation={slideAnimation}
                         width={this.props.width} height={this.props.height} dismissOnTouchOutside={this.props.touchDismiss}>
                <View style={[styles.container,styles.padding8]}>
                    <View style={[styles.line]}>
                        <TextView style={[styles.fontSize16]}>{content}</TextView>
                    </View>
                    <View style={[{flex:1}]}></View>
                    <View style={[styles.line,styles.marginBottom8]}>
                        <View style={{flex:0.2}}/>
                        <TouchableOpacity onPress={press.onPress(this.dDismiss)} style={[styles.center,styles.middle,{flex:1,backgroundColor: '#A0A0A0', borderRadius:8}]}>
                            <TextView style={[styles.fontSize16, styles.padding6,{color:'#ffffff',}]}>取消</TextView>
                        </TouchableOpacity>
                        <View style={{flex:0.3}}/>
                        <TouchableOpacity onPress={press.onPress(this.dConfirm)} style={[styles.center,styles.middle,{flex:1,backgroundColor: '#fa5b55', borderRadius:8}]}>
                            <TextView style={[styles.fontSize16, styles.padding6,{color:'#ffffff'}]}>确定</TextView>
                        </TouchableOpacity>
                        <View style={{flex:0.2}}/>
                    </View>
                </View>
            </PopupDialog>
        );
    }
}
export default DialogView;