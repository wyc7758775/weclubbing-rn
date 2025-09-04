/**
 *
 */
import React, {Component} from 'react';
import PropTypes from 'prop-types';
import {Animated, Easing, View,} from "react-native";
import TextView from '../component/TextView';
import styles from "../core/styles";
import Display from "../core/Display";

class HeadRefreshItem extends Component<{}> {

    constructor(props) {
        super(props);
        this.state={
            count:0,
            show:true,
            content:'',
            height:new Animated.Value(0),
        }
    }

    static defaultProps = {
        count:0,
        content:'',
    };

    props : {
        count:PropTypes.num,
        content:PropTypes.string,
    };

    componentDidMount() {
        this.setState({count:this.props.count,show:true});
        this.showView();
    }

    componentWillUnmount() {
        this.timer && clearTimeout(this.timer)
    }

    showView =()=>{
        Animated.timing(this.state.height, {
            toValue: 1,
            duration: 1000,
        }).start();
        this.timer = setTimeout(this.closeView,6000);
    }

    closeView =()=>{
        Animated.timing(this.state.height, {
            toValue: 0,
            duration: 400,
        }).start();
    }

    setRefrshContent =(content)=>{
        this.setState({content:content,show:true});
        this.showView();
    }

    setRefrshCount =(count)=>{
        this.setState({count:count,show:true});
        this.showView();
    }

    render() {
        var content = '';
        if (this.state.content && this.state.content.length > 0) {
            content = this.state.content;
        }else if (this.props.content && this.props.content.length > 0) {
            content = this.props.content;
        } else if (this.state.count > 0) {
            content = '更新了' + this.state.count + '条消息';
        }

        if(content.length > 0 && this.state.show){
            return (
                <Animated.View style={[styles.centerView,{backgroundColor:global_mainColor.mainColor,height:this.state.height.interpolate({
                        inputRange:[0,1],
                        outputRange:[0,Display.w1(60)]
                    })}]}>
                    <TextView style={{fontSize:14, color:'#fff'}}>{content}</TextView>
                </Animated.View>
            );
        }else{
            return (
                    <View/>
                )
        }
    }
}
export default HeadRefreshItem;