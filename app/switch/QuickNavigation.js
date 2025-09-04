import React, {PureComponent} from 'react';
import {
    Animated,
    StyleSheet,
    View,
    Image,
    TouchableOpacity, Easing
} from "react-native";

import TextView from "../component/TextView";
import Display from "../core/Display";
import QuickButtom from "./component/QuickButtom";
import switchUtil from "./SwitchUtil";
/**
 * 顶部快捷跳转组件，功能直达
 * 出现下滑动画
 */

const timerCount = 300;
const bottomHeight = -500;

class QuickNavigation extends PureComponent<{}> {
    constructor(props) {
        super(props);
        this.state={
            top:new Animated.Value(0),
            opacity:new Animated.Value(0),
            showView:false,
        }
    }
    static defaultProps = {
        navigation:null,
        routerType:null,
    };
    props : {
        navigation:any,
        routerType:any,
    };
    componentDidMount() {
    }
    componentWillUnmount() {
    }

    closeQuick = () =>{
        this.setState({
            showView:false,
            top:new Animated.Value(0),
            opacity:new Animated.Value(0),
        });
    }

    showQuick = () =>{
        this.setState({showView:true},()=>{
            Animated.parallel([
                Animated.timing(this.state.top, {
                    toValue: 1,
                    duration: timerCount,
                    easing: Easing.out(Easing.cubic)//线性滑动
                }),
                Animated.timing(this.state.opacity, {
                    toValue: 1,
                    duration: timerCount,
                    easing: Easing.linear
                })
            ]).start();
        });
    }

    routerView = () =>{
        const { routerType } = this.props;
        let array = switchUtil.getRouterArray(routerType);
        let views = [];
        for(let i = 0; i<array.length; i++){
            let index = i;
            let item = array[index];
            if(item && item.name && item.status >= 0)
            views.push(
                <QuickButtom
                    key={'QuickButtom'+index}
                    popTop={item.text && item.text === '首页'}
                    callBack={this.closeQuick}
                    navigation={this.props.navigation}
                    params={item.params}
                    name={item.name}
                    text={item.text}
                    source={item.source}
                />
            )
        }

        return views;
    }
    render() {
        if(!this.state.showView){
            return null;
        }
        const buttons = this.routerView();

        return (
            <View style={styles.shadeContainer}>
                <Animated.View
                    ref={(ref)=>{
                        this.bgRef = ref;
                    }}
                    style={[styles.container,{
                        top:this.state.top.interpolate({
                            inputRange:[0,1],
                            outputRange:[bottomHeight,0]}),
                        opacity:this.state.opacity,
                    }]}>
                    <View style={styles.rowMidStyle}>
                        <TextView style={styles.fontTitle}>功能直达</TextView>
                        <TouchableOpacity style={styles.touchPadding} onPress={this.closeQuick}>
                            <Image style={styles.closeIcon} source={require('./img/closeBt.png')}></Image>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.lineStyle}>
                        {buttons}
                    </View>
                </Animated.View>
                <TouchableOpacity
                    onPress={this.closeQuick}
                    activeOpacity={1}
                    style={{flex:1}}
                ></TouchableOpacity>
            </View>

        );
    }
};
const styles = StyleSheet.create({
    container:{
        width:'100%',
        backgroundColor:'#242424',
        borderBottomRightRadius:12,
        borderBottomLeftRadius:12,
        paddingTop:Display.w1(44),
        paddingBottom:Display.w1(16),
        paddingLeft:Display.w1(16),

    },
    shadeContainer:{
        position:'absolute',
        width:'100%',
        height:'100%',
        //backgroundColor:'#00000040'
    },
    touchPadding:{
        paddingBottom:Display.w1(12),
        paddingTop:Display.w1(12),
        paddingLeft:Display.w1(30),
        paddingRight:Display.w1(16)
    },

    fontTitle:{
        fontSize:12,
        color:'#ffffff',
        flex:1
    },

    rowMidStyle:{
        flexDirection:'row',
        alignItems:'center',
    },
    closeIcon:{
        tintColor:'#ffffff',
        width:Display.w1(16),
        height:Display.w1(16),
    },

    bgIcon:{
        width:Display.w1(16),
        height:Display.w1(16),
    },

    lineStyle:{
        flexDirection:'row',
        alignItems:'center',
        width:'100%',
        flexWrap:'wrap',
    }

})
export default QuickNavigation;