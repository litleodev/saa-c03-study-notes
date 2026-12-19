// Site-to-Site VPN & Direct Connect — AWS Site-to-Site VPN / AWS Direct Connect. Schema: xem data/README.md
SAA.add("service", {
  "id": "hybrid-network",
  "name": "Site-to-Site VPN & Direct Connect",
  "fullName": "AWS Site-to-Site VPN / AWS Direct Connect",
  "priority": 3,
  "summary": "Kết nối mạng on-premises với AWS: qua internet có mã hóa (VPN) hoặc qua đường truyền riêng (Direct Connect).",
  "sections": [
    {
      "title": "Chọn VPN hay Direct Connect",
      "items": [
        {
          "type": "table",
          "label": "VPN hay Direct Connect",
          "columns": ["Tiêu chí", "Site-to-Site VPN", "Direct Connect (DX)"],
          "rows": [
            ["Đường truyền", "Qua internet", "Đường vật lý riêng"],
            ["Thời gian thiết lập", "Vài phút đến vài giờ", "<b>Vài tuần trở lên</b>: cần lắp đường dây vật lý, thường mất khoảng 1 tháng trở lên"],
            ["Độ ổn định", "Băng thông và độ trễ thay đổi theo internet", "Ổn định, băng thông cao"],
            ["Mã hóa", "Có sẵn (IPsec)", "<b>Mặc định không mã hóa</b>"],
            ["Chi phí", "Thấp", "Cao, nhưng phí truyền dữ liệu ra (Data Transfer Out) rẻ hơn internet; chiều vào AWS miễn phí"],
            ["Dùng khi", "Cần ngay, ngân sách thấp, làm đường dự phòng", "Truyền dữ liệu lớn thường xuyên, cần độ trễ ổn định"]
          ]
        }
      ]
    },
    {
      "title": "Site-to-Site VPN và các mô hình VPN",
      "items": [
        {
          "type": "table",
          "label": "Thành phần của VPN",
          "columns": ["Thành phần", "Nằm ở đâu", "Vai trò"],
          "rows": [
            ["Virtual Private Gateway (VGW)", "Phía AWS, gắn vào <b>một VPC</b>", "Đầu nhận kết nối của VPC."],
            ["Transit Gateway", "Phía AWS", "Thay VGW khi cần nối on-premises với <b>nhiều VPC</b>."],
            ["Customer Gateway (CGW)", "Khai báo trên AWS, đại diện cho thiết bị phía bạn", "Chứa thông tin router/firewall on-premises, ví dụ địa chỉ IP public."]
          ]
        },
        {
          "label": "Tăng throughput Site-to-Site VPN",
          "list": [
            "Mỗi VPN connection có 2 tunnel, mỗi tunnel tối đa khoảng <b>1,25 Gbps</b>.",
            "Muốn vượt mức này → <b>Transit Gateway</b> bật <b>ECMP</b> (equal cost multi-path, chia tải đều qua nhiều đường) với dynamic routing (BGP), rồi thêm nhiều VPN connection.",
            "<b>Virtual Private Gateway không hỗ trợ ECMP</b>."
          ]
        },
        {
          "label": "Accelerated Site-to-Site VPN",
          "text": "dùng Global Accelerator đưa traffic VPN vào edge location gần nhất rồi đi trên mạng AWS, nên độ trễ và độ ổn định tốt hơn. <b>Không tăng giới hạn băng thông</b> mỗi tunnel; chỉ dùng được với VPN gắn vào Transit Gateway."
        },
        {
          "label": "VPN CloudHub",
          "list": [
            "Mô hình hub-and-spoke trên <b>một VGW</b>: nhiều site nối vào VGW (bằng Site-to-Site VPN, kể cả site dùng <b>Direct Connect</b>) gửi nhận dữ liệu được <b>với nhau</b>, không chỉ với VPC.",
            "Mỗi site một BGP ASN riêng.",
            "Chạy qua internet nên rẻ, làm kết nối chính hoặc dự phòng giữa các chi nhánh."
          ]
        },
        {"label": "Client VPN", "text": "cho người dùng cá nhân kết nối vào VPC."}
      ]
    },
    {
      "title": "Direct Connect: loại kết nối, VIF, gateway",
      "items": [
        {
          "type": "table",
          "label": "Loại kết nối DX",
          "columns": ["Loại", "Cách hoạt động", "Dùng khi", "Phân biệt"],
          "rows": [
            ["Dedicated", "Cổng vật lý dành riêng cho bạn: 1, 10, 100 hoặc 400 Gbps.", "Cần băng thông lớn hoặc cần MACsec.", "Đặt qua AWS."],
            ["Hosted", "Đối tác của AWS chia cho bạn một phần đường truyền: từ 50 Mbps đến 25 Gbps.", "Chỉ cần băng thông nhỏ, hoặc muốn đối tác lo phần kết nối.", "Đặt qua đối tác. Không hỗ trợ MACsec."]
          ]
        },
        {
          "type": "table",
          "label": "Direct Connect VIF (virtual interface)",
          "columns": ["VIF", "Vào đâu", "Dùng khi"],
          "rows": [
            ["Public VIF", "Endpoint public của AWS (S3, DynamoDB...) qua DX.", "Truy cập dịch vụ public của AWS mà không đi internet."],
            ["Private VIF", "Một VPC (qua Virtual Private Gateway) hoặc nhiều VPC qua DX Gateway.", "Truy cập tài nguyên trong VPC, kể cả Interface Endpoint."],
            ["Transit VIF", "Transit Gateway (qua DX Gateway).", "Nối on-premises với nhiều VPC qua Transit Gateway."]
          ]
        },
        {
          "label": "Direct Connect Gateway",
          "text": "resource <b>global</b>, cho một hoặc nhiều kết nối DX (kể cả DX ở các region khác nhau) tới nhiều VPC ở nhiều region bằng cách associate VGW của từng VPC."
        },
        {
          "label": "DX Gateway + VGW vs Transit Gateway",
          "list": [
            "<b>DX Gateway + VGW (private VIF)</b> cho on-premises vào nhiều VPC, nhưng <b>các VPC không nói chuyện được với nhau</b> qua DX Gateway.",
            "Cần full-mesh giữa các VPC và on-premises → <b>Transit Gateway + transit VIF</b>; bật <b>route propagation</b> trên TGW route table để route tự cập nhật."
          ]
        }
      ]
    },
    {
      "title": "Direct Connect: mã hóa, HA và chi phí",
      "items": [
        {
          "label": "Mã hóa trên DX",
          "text": "chạy <b>VPN qua DX</b> (IPsec, dùng được với mọi loại kết nối) hoặc <b>MACsec</b> (tốc độ cao, chỉ có ở Dedicated từ 10 Gbps trở lên, tại một số location)."
        },
        {
          "label": "HA cho DX",
          "text": "2 kết nối DX ở 2 location khác nhau, hoặc dùng <b>VPN làm đường dự phòng</b>."
        },
        {
          "label": "Phí truyền dữ liệu qua DX",
          "list": [
            "Chỉ tính chiều ra (Data Transfer Out, AWS → on-premises), chiều vào miễn phí.",
            "Muốn giảm phí thì để phần xử lý tạo ra dữ liệu lớn chạy trong AWS: ví dụ đặt công cụ BI <b>cùng Region với data warehouse</b>, chỉ trang web/dashboard nhỏ đi ra on-premises; đặt tool on-premises thì trả DTO cho toàn bộ kết quả query."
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
