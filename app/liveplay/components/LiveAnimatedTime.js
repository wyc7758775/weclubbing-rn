import React
    from "react";
import {
    Animated,
    Easing,
    Platform,
    Text
} from "react-native";
import PropTypes from "prop-types";
import util from "../../core/util";

export default class LiveAnimatedTime extends React.PureComponent {
    static propTypes = {
        textStyle: Text.propTypes.style,
        duration: PropTypes.number,
        animateType: PropTypes.oneOf(['timing', 'spring']),
        animateConfig: PropTypes.object,
        textConfig: PropTypes.object,
        text: PropTypes.number,
        initialValue: PropTypes.number,
        isStartAnimation: PropTypes.bool,
        fontSize: PropTypes.number,
        startOverAgainCallback:PropTypes.func,
    }

    static defaultProps = {
        textStyle: {},
        duration: 60000,
        animateType: 'timing',
        animateConfig: {},
        textConfig: {},
        text: 0,
        initialValue: 0,
        isStartAnimation: true,
        fontSize: 11,
        startOverAgainCallback: null,
    }

    constructor(props) {
        super(props)
        const magicValue = new Animated.Value(props.initialValue)
        this.state = {
            magicValue,
            isStartAnimation: true,
            hour: 0, //时
            minute: 0, //分
            second: props.text, //秒
            totalMinute: 0,
        }
        magicValue.addListener(({ value }) => {
            let currentValue = ~~value
            if (value == 60) {
                currentValue = 0
            }
            this.setState({ second: currentValue  })
        })
    }

    componentDidMount() {
        if(this.state.isStartAnimation) {
            requestAnimationFrame(() => {
                this.animateStart()
            })
        }
    }

    componentWillReceiveProps(nextProps) {
        // if (this.props.text !== nextProps.text) {
        //     this.animateStart(nextProps)
        // }
    }

    requestSecond =()=> {
        let totalSecond = 0;
        if (this.state.minute > 0){
            totalSecond = this.state.minute * 60 + this.state.second;
        }
        return totalSecond;
    }

    animateStop =()=> {
        let cuTime =  FormatZero(this.state.hour, 2) + ':' + FormatZero(this.state.minute, 2) + ':' + FormatZero(this.state.second, 2);
        return cuTime;
    }

    animateStart = props => {
        const { text, animateType = 'timing', animateConfig,  duration} = props || this.props
        this.state.magicValue.setValue(0);
        Animated[animateType](this.state.magicValue, {
            toValue: text,
            easing: Easing.linear,
            duration: duration,
            useNativeDriver: true,
            ...animateConfig,
        }).start(() => {
            this.setState({minute:this.state.minute + 1,totalMinute:this.state.totalMinute + 1},()=>{
                if (this.state.minute == 60){
                    this.setState({hour:this.state.hour + 1,minute:0,second:0});
                }
                // 判断如果当前录制时间等于规定录制时间，自动停止录制并保存
                if (this.state.totalMinute == 125 && this.props.startOverAgainCallback){
                    this.props.startOverAgainCallback();
                }
                this.animateStart();
            });
        })
    }

    render() {
        const { textConfig, textStyle, fontSize } = this.props
        const { hour, minute, second } = this.state
        let displayValueTime = FormatZero(hour, 2) + ':' + FormatZero(minute, 2) + ':' + FormatZero(second, 2);
        const size = util.displayFontSize(fontSize)
        const fontStyle = Platform.OS === 'android'? {fontFamily: ''} : {}
        return (
            <Animated.Text style={[textStyle, {fontSize: size}, fontStyle]} {...textConfig}>
                {displayValueTime}
            </Animated.Text>
        )
    }
}
const FormatZero = (num, len) => { // 当前数字位数不足即向数值前面位数补零
    /**
     * 例如：
     * <Text>{formatZero(数值,位数)}</Text>
     */
    if(String(num).length > len) return num;
    return (Array(len).join(0) + num).slice(-len);
}
