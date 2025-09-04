import React from 'react'

import {

    View,

    ART

} from 'react-native'



export default class Line extends React.Component{
    constructor(props) {
        super(props);

    }


    render(){



        const path = ART.Path();
        path.moveTo(1,1); //将起始点移动到(1,1) 默认(0,0)
        path.lineTo(300,1); //连线到目标点(300,1)

        return(

            <View style={this.props.style}>
                <View style={{marginTop:40}}>
                <ART.Surface width={300} height={2}>

                    <ART.Shape d={path} stroke="#000000" strokeWidth={5} />

                </ART.Surface>
                </View>
            </View>

        )

    }

}