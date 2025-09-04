import React from 'react';
import PropTypes from 'prop-types';
import {
    StyleSheet,
    View,
    Text,
    ActivityIndicator,
    Image,
} from 'react-native';
import TextView from "../TextView";
import constant from "../../core/constant";

class Loading extends React.Component {

    constructor(props) {
        super(props);
    }

    props: {
        loadingHint: PropTypes.string,
        indicatorColor: any,
        containerBgColor: any,
        borderRadius:PropTypes.number,
        backColor: any,
        width:PropTypes.number,
        height:PropTypes.number,
    };

    static defaultProps = {
        loadingHint: "加载中...",
        indicatorColor: "#999999",
        //containerBgColor: 'rgba(102,102,102,0.2)',
        containerBgColor: 'rgba(102,102,102,0.2)',
        borderRadius:8,
        backColor:"#525758aa",
        width:110,
        height:80,
    };

    render() {
        let hasHint = this.props.loadingHint && this.props.loadingHint.length > 0;
        return (
            <View  style={[styles.loading,{borderRadius:this.props.borderRadius,backgroundColor: "transparent"}]}>
                {
                    this.props.containerBgColor && this.props.containerBgColor === "transparent" ?
                        <View style={{width:this.props.width,height:this.props.height,borderRadius:this.props.borderRadius, justifyContent: 'center',alignItems: 'center',backgroundColor:"transparent"}}>
                            <ActivityIndicator color={this.props.indicatorColor}/>
                            {hasHint ?
                            <TextView style={[styles.loadingTitle,styles.absolute,styles.bottom, {color: this.props.indicatorColor,marginBottom:10}]}>{this.props.loadingHint}</TextView> : null}
                        </View>:
                        <View style={{width:this.props.width,height:this.props.height,borderRadius: this.props.borderRadius, justifyContent: 'center',alignItems: 'center',backgroundColor:this.props.backColor}}>
                            <ActivityIndicator color={"#ffffff"}/>
                            {/*<Image source={require("./loadingGif.gif")} style={{resizeMode:"contain",width: 100 * constant.WINDOW.width / 375}}></Image>*/}
                            {hasHint ?
                                <TextView style={[styles.loadingTitle,styles.absolute,styles.bottom, {color: "#ffffff",marginBottom:10}]}>{this.props.loadingHint}</TextView> : null}
                        </View>
                }

            </View>
        )
    }

}

const styles = StyleSheet.create({
    loading: {
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        top:0, bottom:0, left:0, right:0,
    },
    loadingTitle: {
        marginTop: 10,
        fontSize: 14,
    }
});

export default Loading;
