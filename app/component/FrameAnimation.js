import React,{Component} from "react";
import {View,Animated,Easing,Image} from "react-native";
class FrameAnimation extends Component<{}> {
    constructor(props) {
        super(props);
        this.state = {
            frameValue: new Animated.Value(0),
            imageSource: 0,
        }

    }

    componentDidMount() {
        //视觉是最低一秒30帧，平均一帧33毫秒。
        if(this.props.imageSources && this.props.imageSources.length>0){
            let num = this.props.imageSources.length;

            //监听变动设置切换
            this.state.frameValue.addListener((event) => {
                let nextImage = parseInt(event.value);
                if (nextImage >= 0 && nextImage !== this.state.imageSource) {
                    this.setState({
                        imageSource: parseInt(event.value),
                    });
                }
            });
            this._startAnimation(num, (num-1)*this.props.delay);
        }



    }


    static defaultProps = {
        imageSources:[],
        width:100,
        height:100,
        loop:true,
        delay:33,
        endCallBack:null,
    };

    props : {
        imageSources:any,
        width:PropTypes.number,
        height:PropTypes.number,
        loop:PropTypes.bool,
        delay:PropTypes.number,
        endCallBack:PropTypes.func,
    };

    _startAnimation(toValue, duration) {
        this.state.frameValue.setValue(0);
        this.setState({
            imageSource: 0,
        });
        this._animated = Animated.timing(
            this.state.frameValue,
            {
                toValue: toValue,
                duration: duration,
                easing: Easing.linear,
            }
        );
        this._animated.start(() => {
            if(this.props.loop){
                let num = this.props.imageSources.length;
                this._startAnimation(num, (num-1)*this.props.delay)
            }else{
                if(this.props.endCallBack){
                    this.props.endCallBack();
                }
            }
        });
    }

    render(){
        //建立加载缓存,提前加载
        const ImageList = [];
        for(var i = 0;i<this.props.imageSources.length;i++){
            let index = i;
            if(index == this.state.imageSource){
                ImageList.push(<Image key={"index"+index} style={{resizeMode:"contain",height: this.props.height, width: this.props.width}} source={this.props.imageSources[index]}/>)
            }else{
                ImageList.push(<Image key={"index"+index} style={{resizeMode:"contain",height: 0, width: 0}} source={this.props.imageSources[index]}/>)
            }
        }
        return(
            <View>
                {ImageList}
            </View>

        );
    }
}


export default FrameAnimation;