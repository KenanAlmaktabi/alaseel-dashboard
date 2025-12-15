import { Button } from "@mui/material";

export default function AddButton({onAdd}) {
  return (<>
    <Button
      variant="contained"
      color="primary"
      onClick={onAdd}
      sx={{ border: "none", borderRadius: "30px", width: "100px", height: "40px" }}
    >
      إضافة
    </Button>
  </>)
}