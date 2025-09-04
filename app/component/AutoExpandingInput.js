import React, {Component} from 'react';
import PropTypes from 'prop-types';
import TextInput from '../component/textinput'

class AutoExpandingInput extends Component<{}> {

    constructor(props) {
        super(props);
        this.state = { height:this.props.height };
    }

    onContentSizeChange = (event) => {
        var height = 0;
        if(event && event.nativeEvent && event.nativeEvent.contentSize){
            height = event.nativeEvent.contentSize.height;
            this.setState({ height: height });
        }
    };

    static defaultProps = {
        height:40,
        fontSize:18,
    }

    props : {
        height:PropTypes.number,
        fontSize:PropTypes.number,
    };

    render() {
        return (
            <TextInput {...this.props}
                       allowFontScaling = {false}
                       onContentSizeChange={this.onContentSizeChange}
                       underlineColorAndroid="transparent"
                       textAlignVertical='top'
                       style={[{fontSize: this.props.fontSize,height:Math.max(this.props.height, this.state.height+20)
                       }]}
            />
        );
    }
}
export default AutoExpandingInput;
