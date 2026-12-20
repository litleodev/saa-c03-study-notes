// Site-to-Site VPN & Direct Connect — AWS Site-to-Site VPN / AWS Direct Connect. Schema: xem data/README.md
SAA.add("service", {
  "id": "hybrid-network",
  "name": "Site-to-Site VPN & Direct Connect",
  "fullName": "AWS Site-to-Site VPN / AWS Direct Connect",
  "priority": 3,
  "summary": "Hai dịch vụ nối mạng on-premises (hạ tầng đặt tại trung tâm dữ liệu hoặc văn phòng của bạn) với VPC trên AWS: Site-to-Site VPN tạo đường hầm mã hóa đi qua internet, còn Direct Connect là một đường truyền vật lý riêng không đi qua internet. Nhờ đó máy ở hai phía liên lạc với nhau bằng IP private như trong cùng một mạng.",
  "sections": [
    {
      "title": "Khái niệm nền",
      "items": [
        {
          "label": "Hybrid network",
          "text": "Mô hình mạng trong đó <b>mạng on-premises</b> (trung tâm dữ liệu, văn phòng của bạn) và <b>VPC trên AWS</b> được nối với nhau, để máy ở hai phía liên lạc bằng IP private. AWS có hai cách nối chính: Site-to-Site VPN và Direct Connect."
        },
        {
          "label": "VPN",
          "text": "<b>Virtual Private Network</b>: một kết nối riêng tư được dựng <b>trên nền một mạng công cộng</b> (thường là internet). Dữ liệu được mã hóa trước khi gửi đi, nên dù đi qua internet, người ngoài không đọc được.",
          "children": [
            {
              "label": "IPsec",
              "text": "Bộ giao thức <b>mã hóa và xác thực gói tin IP</b>, là chuẩn phổ biến để dựng VPN giữa hai mạng. Site-to-Site VPN của AWS dùng IPsec."
            },
            {
              "label": "Tunnel",
              "text": "<b>Đường hầm</b> giữa hai thiết bị ở hai đầu VPN: gói tin gốc được mã hóa rồi bọc trong một gói tin khác để đi qua internet, đầu bên kia mở ra và giải mã."
            }
          ]
        },
        {
          "label": "BGP",
          "text": "<b>Border Gateway Protocol</b>: giao thức để hai router <b>tự động trao đổi thông tin route</b> với nhau, tức báo cho nhau biết mỗi bên đi tới được những dải IP nào. Khi mạng thay đổi, route tự cập nhật mà không cần sửa tay.",
          "children": [
            {
              "label": "ASN",
              "text": "<b>Autonomous System Number</b>: con số định danh một mạng khi tham gia BGP. Mỗi bên trong một phiên BGP có một ASN."
            },
            {
              "label": "Static routing và dynamic routing",
              "text": "Hai cách khai báo route cho một kết nối. <b>Static routing</b>: bạn tự nhập các dải IP của phía bên kia. <b>Dynamic routing</b>: hai bên dùng BGP để tự trao đổi và cập nhật route."
            }
          ]
        },
        {
          "type": "table",
          "label": "So sánh Site-to-Site VPN và Direct Connect",
          "columns": ["Tiêu chí", "Site-to-Site VPN", "Direct Connect (DX)"],
          "rows": [
            ["Đường truyền", "Qua internet", "Đường vật lý riêng"],
            ["Thời gian thiết lập", "Vài phút đến vài giờ", "<b>Vài tuần trở lên</b>: cần lắp đường dây vật lý, thường mất khoảng 1 tháng trở lên"],
            ["Độ ổn định", "Băng thông và độ trễ thay đổi theo internet", "Ổn định, băng thông cao"],
            ["Mã hóa", "Có sẵn (IPsec)", "<b>Mặc định không mã hóa</b>"],
            ["Chi phí", "Thấp", "Cao, nhưng phí truyền dữ liệu ra (Data Transfer Out) rẻ hơn internet; chiều vào AWS miễn phí"],
            ["Thường dùng cho", "Kết nối cần có ngay, ngân sách thấp, đường dự phòng", "Truyền dữ liệu lớn thường xuyên, cần độ trễ ổn định"]
          ]
        }
      ]
    },
    {
      "title": "Site-to-Site VPN",
      "items": [
        {
          "label": "Site-to-Site VPN",
          "text": "Dịch vụ VPN do AWS quản lý, <b>nối cả một mạng on-premises với VPC</b> bằng các tunnel IPsec đi qua internet. Mọi máy trong mạng on-premises dùng chung kết nối này, không phải cài phần mềm trên từng máy.",
          "list": [
            "Mỗi <b>VPN connection</b> (một kết nối Site-to-Site VPN) có <b>2 tunnel</b> để dự phòng cho nhau, mỗi tunnel tối đa khoảng <b>1,25 Gbps</b>. Hiện nay VPN gắn vào Transit Gateway hoặc Cloud WAN có thể chọn <b>Large Bandwidth Tunnel</b> tới 5 Gbps mỗi tunnel (không áp dụng cho Virtual Private Gateway và Accelerated VPN); đề SAA-C03 vẫn dùng mốc 1,25 Gbps.",
            "Một VPN connection nối hai đầu: <b>Customer Gateway</b> ở phía bạn và <b>Virtual Private Gateway</b> hoặc <b>Transit Gateway</b> ở phía AWS.",
            "Thiết lập nhanh, từ vài phút đến vài giờ, vì chỉ cần cấu hình chứ không lắp đặt gì."
          ],
          "children": [
            {
              "label": "Customer Gateway (CGW)",
              "text": "Một <b>resource khai báo trên AWS, đại diện cho thiết bị phía bạn</b> (router hoặc firewall on-premises). Nó chứa thông tin của thiết bị đó, ví dụ địa chỉ IP public, để AWS biết đầu bên kia của VPN ở đâu."
            },
            {
              "label": "Virtual Private Gateway (VGW)",
              "text": "<b>Đầu nhận kết nối VPN ở phía AWS</b>, gắn vào <b>một VPC</b>. VGW nằm ở phía AWS, không nằm ở on-premises. VGW cũng là đầu nhận của Direct Connect private VIF."
            },
            {
              "label": "Transit Gateway làm đầu VPN",
              "text": "<a href=\"#vpc\">Transit Gateway</a> (router trung tâm nối nhiều VPC, định nghĩa ở trang VPC) có thể thay VGW làm đầu nhận VPN ở phía AWS. Khi đó một kết nối VPN đưa on-premises tới <b>nhiều VPC</b> đang gắn vào Transit Gateway, thay vì chỉ một VPC."
            },
            {
              "type": "table",
              "label": "So sánh các thành phần của VPN",
              "columns": ["Thành phần", "Nằm ở đâu", "Vai trò"],
              "rows": [
                ["Virtual Private Gateway (VGW)", "Phía AWS, gắn vào <b>một VPC</b>", "Đầu nhận kết nối của VPC."],
                ["Transit Gateway", "Phía AWS", "Thay VGW khi cần nối on-premises với <b>nhiều VPC</b>."],
                ["Customer Gateway (CGW)", "Khai báo trên AWS, đại diện cho thiết bị phía bạn", "Chứa thông tin router/firewall on-premises, ví dụ địa chỉ IP public."]
              ]
            }
          ]
        },
        {
          "label": "ECMP",
          "text": "<b>Equal-cost multi-path</b>: kỹ thuật định tuyến <b>chia tải đều qua nhiều đường có chi phí bằng nhau</b>, nên tổng băng thông bằng tổng của các đường cộng lại.",
          "list": [
            "<b>Transit Gateway</b> hỗ trợ ECMP khi VPN dùng dynamic routing (BGP): thêm nhiều VPN connection vào Transit Gateway thì throughput tổng vượt được mức 1,25 Gbps của một tunnel.",
            "<b>Virtual Private Gateway không hỗ trợ ECMP</b>."
          ]
        },
        {
          "label": "Accelerated Site-to-Site VPN",
          "text": "Tùy chọn của Site-to-Site VPN dùng <a href=\"#cloudfront\">Global Accelerator</a> để đưa traffic VPN vào <b>edge location</b> (điểm hiện diện của AWS gần người dùng) gần nhất, rồi đi tiếp trên mạng riêng của AWS thay vì internet. Nhờ vậy độ trễ và độ ổn định tốt hơn.",
          "list": [
            "<b>Không tăng giới hạn băng thông</b> của mỗi tunnel.",
            "Chỉ dùng được với VPN gắn vào <b>Transit Gateway</b>."
          ]
        },
        {
          "label": "VPN CloudHub",
          "text": "Mô hình <b>hub-and-spoke</b> (một điểm trung tâm, các nhánh nối vào) dựng trên <b>một VGW</b>: nhiều site cùng nối vào VGW đó và gửi nhận dữ liệu được <b>với nhau</b>, không chỉ với VPC.",
          "list": [
            "Các site nối vào VGW bằng Site-to-Site VPN; site dùng <b>Direct Connect</b> vào cùng VGW cũng tham gia được.",
            "Mỗi site dùng một <b>BGP ASN riêng</b>.",
            "Chạy qua internet nên rẻ, thường làm kết nối chính hoặc dự phòng giữa các chi nhánh."
          ]
        },
        {
          "label": "Client VPN",
          "text": "Dịch vụ VPN do AWS quản lý dành cho <b>người dùng cá nhân</b>: từng máy tính cài phần mềm VPN client rồi kết nối vào VPC. Khác với Site-to-Site VPN, vốn nối cả một mạng với VPC."
        }
      ]
    },
    {
      "title": "Direct Connect",
      "items": [
        {
          "label": "Direct Connect (DX)",
          "text": "Dịch vụ cung cấp <b>đường truyền vật lý riêng</b> giữa mạng on-premises và AWS, <b>không đi qua internet</b>. Thiết bị của bạn được nối cáp tới thiết bị của AWS tại một <b>Direct Connect location</b> (trung tâm dữ liệu trung gian có sẵn thiết bị của AWS).",
          "list": [
            "Băng thông cao và độ trễ ổn định vì không phụ thuộc internet.",
            "Thiết lập mất <b>vài tuần trở lên</b> (thường khoảng 1 tháng trở lên) vì phải lắp đường dây vật lý.",
            "<b>Mặc định không mã hóa</b> dữ liệu.",
            "Route giữa hai phía được trao đổi bằng BGP."
          ],
          "children": [
            {
              "label": "Dedicated connection",
              "text": "Một <b>cổng vật lý dành riêng cho bạn</b>, đặt trực tiếp qua AWS. Tốc độ 1, 10, 100 hoặc 400 Gbps. Hợp với nhu cầu băng thông lớn, và là loại hỗ trợ MACsec."
            },
            {
              "label": "Hosted connection",
              "text": "Kết nối do <b>đối tác của AWS</b> (AWS Direct Connect Partner) cung cấp: đối tác đã có sẵn đường truyền tới AWS và chia cho bạn một phần. Tốc độ từ 50 Mbps đến 25 Gbps, đặt qua đối tác. Hợp khi chỉ cần băng thông nhỏ hoặc muốn đối tác lo phần kết nối. Không hỗ trợ MACsec."
            },
            {
              "type": "table",
              "label": "So sánh Dedicated connection và Hosted connection",
              "columns": ["Tiêu chí", "Dedicated", "Hosted"],
              "rows": [
                ["Bản chất", "Cổng vật lý dành riêng cho bạn", "Một phần đường truyền của đối tác"],
                ["Tốc độ", "1, 10, 100 hoặc 400 Gbps", "Từ 50 Mbps đến 25 Gbps"],
                ["Đặt qua", "AWS", "Đối tác của AWS"],
                ["MACsec", "Có", "<b>Không</b>"],
                ["Thường dùng cho", "Băng thông lớn, hoặc cần MACsec", "Băng thông nhỏ, hoặc muốn đối tác lo phần kết nối"]
              ]
            }
          ]
        },
        {
          "label": "Virtual interface (VIF)",
          "text": "Một <b>kết nối logic chạy trên đường Direct Connect vật lý</b>, quyết định traffic trên đường đó đi vào đâu trong AWS. Một đường DX muốn dùng được phải có ít nhất một VIF, và có ba loại VIF theo đích đến.",
          "children": [
            {
              "label": "Public VIF",
              "text": "VIF đi tới các <b>endpoint public của AWS</b> (S3, DynamoDB...) qua DX. Dùng để truy cập dịch vụ public của AWS mà không đi internet."
            },
            {
              "label": "Private VIF",
              "text": "VIF đi vào <b>VPC</b>: một VPC (qua Virtual Private Gateway) hoặc nhiều VPC (qua Direct Connect Gateway). Dùng để truy cập tài nguyên trong VPC bằng IP private, kể cả <a href=\"#vpc\">Interface Endpoint</a>."
            },
            {
              "label": "Transit VIF",
              "text": "VIF đi vào <b><a href=\"#vpc\">Transit Gateway</a></b> (qua Direct Connect Gateway). Dùng để nối on-premises với nhiều VPC đang gắn vào Transit Gateway."
            },
            {
              "type": "table",
              "label": "So sánh Public VIF, Private VIF và Transit VIF",
              "columns": ["VIF", "Vào đâu", "Thường dùng cho"],
              "rows": [
                ["Public VIF", "Endpoint public của AWS (S3, DynamoDB...) qua DX.", "Truy cập dịch vụ public của AWS mà không đi internet."],
                ["Private VIF", "Một VPC (qua Virtual Private Gateway) hoặc nhiều VPC qua DX Gateway.", "Truy cập tài nguyên trong VPC, kể cả Interface Endpoint."],
                ["Transit VIF", "Transit Gateway (qua DX Gateway).", "Nối on-premises với nhiều VPC qua Transit Gateway."]
              ]
            }
          ]
        },
        {
          "label": "Direct Connect Gateway",
          "text": "Một resource <b>global</b> (không thuộc Region nào) đứng giữa kết nối DX và các VPC, cho phép <b>một hoặc nhiều kết nối DX đi tới nhiều VPC ở nhiều Region</b>. Các kết nối DX có thể nằm ở các Region khác nhau.",
          "children": [
            {
              "label": "Direct Connect Gateway với VGW",
              "text": "Cách nối dùng <b>private VIF</b>: associate VGW của từng VPC vào Direct Connect Gateway. On-premises đi vào được nhiều VPC, nhưng <b>các VPC không nói chuyện được với nhau</b> qua Direct Connect Gateway."
            },
            {
              "label": "Direct Connect Gateway với Transit Gateway",
              "text": "Cách nối dùng <b>transit VIF</b>: Direct Connect Gateway nối vào Transit Gateway. Vì Transit Gateway có bắc cầu, các VPC và on-premises đều đi tới nhau được (full-mesh). Bật <b>route propagation</b> trên route table của Transit Gateway thì route tự cập nhật."
            },
            {
              "type": "table",
              "label": "So sánh Direct Connect Gateway với VGW và với Transit Gateway",
              "columns": ["Tiêu chí", "DX Gateway + VGW", "DX Gateway + Transit Gateway"],
              "rows": [
                ["Loại VIF", "Private VIF", "Transit VIF"],
                ["On-premises tới nhiều VPC", "Có", "Có"],
                ["VPC nói chuyện với VPC", "<b>Không</b>", "<b>Có</b> (full-mesh)"],
                ["Cập nhật route", "Associate VGW của từng VPC", "Route propagation trên route table của Transit Gateway"]
              ]
            }
          ]
        }
      ]
    },
    {
      "title": "Mã hóa, HA và chi phí của Direct Connect",
      "items": [
        {
          "label": "Mã hóa trên Direct Connect",
          "text": "Direct Connect mặc định không mã hóa, nên muốn dữ liệu trên đường DX được mã hóa thì phải thêm một trong hai cơ chế sau.",
          "children": [
            {
              "label": "VPN over Direct Connect",
              "text": "Chạy một kết nối <b>Site-to-Site VPN (IPsec) bên trên đường DX</b>: traffic vừa đi đường riêng vừa được mã hóa. Dùng được với mọi loại kết nối DX."
            },
            {
              "label": "MACsec",
              "text": "Chuẩn <b>mã hóa ở tầng 2</b> (tầng liên kết dữ liệu), mã hóa ngay trên đường cáp giữa thiết bị của bạn và thiết bị của AWS, cho tốc độ cao. Chỉ có ở kết nối <b>Dedicated từ 10 Gbps trở lên</b>, tại một số location."
            }
          ]
        },
        {
          "label": "High availability cho Direct Connect",
          "text": "Một kết nối DX là một đường vật lý đơn lẻ nên tự nó không có dự phòng. Có hai cách tạo đường dự phòng.",
          "list": [
            "Dùng <b>2 kết nối DX ở 2 location khác nhau</b>.",
            "Dùng <b>Site-to-Site VPN làm đường dự phòng</b> cho DX; cách này rẻ hơn vì VPN chạy qua internet."
          ]
        },
        {
          "label": "Phí truyền dữ liệu qua Direct Connect",
          "text": "Direct Connect chỉ tính phí <b>chiều ra</b> (Data Transfer Out, viết tắt DTO, tức dữ liệu đi từ AWS về on-premises); chiều vào AWS miễn phí. Mức phí DTO qua DX rẻ hơn qua internet.",
          "list": [
            "Phí tính theo lượng dữ liệu thực sự đi ra khỏi AWS, nên phần xử lý tạo ra dữ liệu lớn chạy trong AWS thì ít tốn phí hơn.",
            "Ví dụ: công cụ BI (báo cáo, phân tích dữ liệu) đặt <b>cùng Region với data warehouse</b> thì chỉ trang web/dashboard nhỏ đi ra on-premises; đặt công cụ đó ở on-premises thì phải trả DTO cho toàn bộ kết quả query."
          ]
        }
      ]
    }
  ],
  "tips": [
    {"q": "Cần kết nối on-premises với AWS ngay hôm nay", "a": "<b>Site-to-Site VPN</b>."},
    {
      "q": "Cần băng thông ổn định lâu dài, dữ liệu lớn thường xuyên",
      "a": "<b>Direct Connect</b>."
    },
    {
      "q": "Nối mạng on-premises với VPC, yêu cầu mã hóa, không nhắc băng thông/độ trễ",
      "a": "<b>Site-to-Site VPN</b>. Loại DX đứng một mình, Client VPN, bastion host."
    },
    {"q": "Đáp án đặt VGW ở on-premises hoặc CGW ở cả hai phía", "a": "sai."},
    {"q": "Nối on-premises với nhiều VPC qua một kết nối VPN", "a": "<b>Transit Gateway</b>."},
    {
      "q": "Cần <b>maximize VPN throughput</b>",
      "a": "<b>Transit Gateway + ECMP</b> + thêm VPN connection. Loại Global Accelerator (Accelerated VPN), S3 Transfer Acceleration, VGW + ECMP."
    },
    {
      "q": "HQ dùng DX, chi nhánh dùng Site-to-Site VPN vào cùng VGW, cần chi nhánh nói chuyện với nhau và với HQ",
      "a": "<b>AWS VPN CloudHub</b>. Loại VPC Peering, VPC Endpoint, Software VPN."
    },
    {
      "q": "Qua DX vào VPC hoặc Interface Endpoint",
      "a": "<b>private VIF</b>; vào S3 public endpoint → <b>public VIF</b>; vào nhiều VPC qua Transit Gateway → <b>transit VIF</b>."
    },
    {"q": "Một DX dùng cho nhiều VPC ở nhiều region", "a": "<b>Direct Connect Gateway</b>."},
    {
      "q": "DX ở hai region (hoặc hai công ty sáp nhập), nhiều VPC nhiều region, ít vận hành",
      "a": "<b>một Direct Connect Gateway</b> + associate VGW các VPC. Loại inter-region VPC peering, mesh VPN trên EC2, private VIF thẳng vào VPC region khác."
    },
    {
      "q": "Hàng chục VPC + DX, cần full-mesh (cả VPC-to-VPC), bỏ quản lý nhiều private VIF",
      "a": "<b>Transit Gateway + transit VIF</b>. Loại DX Gateway + VGW, PrivateLink, nhiều VPN riêng lẻ."
    },
    {"q": "Dữ liệu qua DX phải được mã hóa", "a": "<b>VPN over DX</b>."},
    {"q": "Đã có DX, cần đường dự phòng rẻ", "a": "<b>Site-to-Site VPN</b> backup."},
    {
      "q": "Giảm phí egress qua DX cho công cụ BI",
      "a": "đặt BI <b>cùng Region với data warehouse</b>, người dùng truy cập qua DX."
    }
  ],
  "compare": []
});
