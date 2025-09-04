import React,{Component} from "react";
import {StatusBar, View, Platform} from "react-native";
import Display from "../core/Display";

class StatusBarAndroid extends Component<{}> {
    constructor(props) {
        super(props);
        this.state={
            barColor:this.props.isWhite,
            current:false,
            height:Display.w1(36),
            refresh:this.props.refresh,
        }
    }
    componentDidMount(){
    }
    componentWillUnmount(){
    }

    static defaultProps = {
        isWhite:false,
        refresh:true,
    };
    props : {
        isWhite:PropTypes.bool,
        refresh:PropTypes.bool,
    };

    render(){
        let isTitleBar = Platform.OS === 'android' ? true:false;
        let isWhite = this.props.isWhite;
        let titleView = null;
        let statusBarHeight = StatusBar.currentHeight;
        //如果拿不到状态栏高度，就默认一个
        let height = Display.w1(44);
        //拿到状态栏高度后状态栏加上一个间距
        if(statusBarHeight && statusBarHeight > 0){
            height = statusBarHeight + Display.w1(6);
        }
        if(isTitleBar){
            if(isWhite){
                titleView = <StatusBar hidden={false} ref={(ref)=>{this.StatusBar = ref}} barStyle={isWhite ? 'light-content':'dark-content'} backgroundColor="rgba(0, 0, 0, 0)" translucent={true}/>
            }else{
                titleView = <StatusBar hidden={false} ref={(ref)=>{this.StatusBar = ref}} barStyle={isWhite ? 'light-content':'dark-content'} backgroundColor="rgba(0, 0, 0, 0)" translucent={true}/>;
            }
        }
        return(
                <View>
                    {
                        isTitleBar ?
                            <View style={[{height:height}]}>
                                {titleView}
                            </View>:
                            null
                    }
                </View>

        );
    }
}

export default StatusBarAndroid;

